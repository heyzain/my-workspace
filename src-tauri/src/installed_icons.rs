use std::{
    collections::{HashMap, HashSet},
    sync::{Arc, Mutex},
    time::{Duration, Instant},
};

const MAX_BATCH: usize = 24;
const CATALOG_TTL: Duration = Duration::from_secs(180);

#[derive(Clone, Default)]
pub struct IconCatalog(Arc<Mutex<CachedIcons>>);

#[derive(Default)]
struct CachedIcons {
    refreshed: Option<Instant>,
    installed: HashSet<String>,
    images: HashMap<String, Option<String>>,
}

impl CachedIcons {
    fn replace(&mut self, ids: HashSet<String>) {
        self.images
            .retain(|id, icon| ids.contains(id) && icon.is_some());
        self.installed = ids;
        self.refreshed = Some(Instant::now());
    }
}

impl IconCatalog {
    pub fn remember(&self, apps: &[crate::installed_apps::InstalledApp]) {
        if let Ok(mut cache) = self.0.lock() {
            cache.replace(apps.iter().map(|app| app.id.clone()).collect());
        }
    }

    #[cfg(windows)]
    fn get(&self, ids: Vec<String>) -> Result<HashMap<String, String>, String> {
        let mut cache = self
            .0
            .lock()
            .map_err(|_| "The Windows icon cache is unavailable.")?;
        if cache
            .refreshed
            .is_none_or(|time| time.elapsed() >= CATALOG_TTL)
        {
            let apps = crate::installed_apps::catalog()?;
            cache.replace(apps.into_iter().map(|app| app.id).collect());
        }
        let apartment = windows_icons::ComApartment::enter()?;
        let mut result = HashMap::new();
        for id in ids {
            if !cache.installed.contains(&id) || !safe_namespace_id(&id) {
                continue;
            }
            if let Some(icon) = cache
                .images
                .entry(id.clone())
                .or_insert_with(|| apartment.icon(&id))
            {
                result.insert(id, icon.clone());
            }
        }
        Ok(result)
    }
}

#[cfg(windows)]
fn safe_namespace_id(id: &str) -> bool {
    !id.is_empty()
        && !id.chars().any(char::is_control)
        && !id.contains('/')
        && !id.split('\\').any(|part| part == "." || part == "..")
}

#[tauri::command]
pub async fn get_installed_app_icons(
    app_ids: Vec<String>,
    catalog: tauri::State<'_, IconCatalog>,
) -> Result<HashMap<String, String>, String> {
    if app_ids.len() > MAX_BATCH {
        return Err("Too many icons requested at once.".into());
    }
    #[cfg(windows)]
    {
        let catalog = catalog.inner().clone();
        tauri::async_runtime::spawn_blocking(move || catalog.get(app_ids))
            .await
            .map_err(|_| "Windows icon extraction did not respond.".to_string())?
    }
    #[cfg(not(windows))]
    {
        let _ = (catalog, app_ids);
        Ok(HashMap::new())
    }
}

#[cfg(windows)]
mod windows_icons {
    use base64::{Engine, engine::general_purpose::STANDARD};
    use core::{ffi::c_void, mem::size_of};
    use windows::{
        Win32::{
            Foundation::SIZE,
            Graphics::Gdi::{
                BI_RGB, BITMAP, BITMAPINFO, CreateCompatibleDC, DIB_RGB_COLORS, DeleteDC,
                DeleteObject, GetDIBits, GetObjectW, HBITMAP, HDC, HGDIOBJ,
            },
            System::Com::{COINIT_APARTMENTTHREADED, CoInitializeEx, CoUninitialize, IBindCtx},
            UI::Shell::{IShellItemImageFactory, SHCreateItemFromParsingName, SIIGBF_ICONONLY},
        },
        core::PCWSTR,
    };

    pub struct ComApartment;

    impl ComApartment {
        pub fn enter() -> Result<Self, String> {
            // Shell icon reads run on a blocking worker, not the WebView/UI thread.
            unsafe { CoInitializeEx(None, COINIT_APARTMENTTHREADED) }
                .ok()
                .map_err(|_| "Windows could not initialize its icon reader.".to_string())?;
            Ok(Self)
        }

        pub fn icon(&self, id: &str) -> Option<String> {
            let paths = [
                format!("shell:AppsFolder\\{id}"),
                format!("shell:::{{4234d49b-0245-4df3-b780-3893943456e1}}\\{id}"),
            ];
            let image = paths.into_iter().find_map(|path| {
                let path: Vec<u16> = path.encode_utf16().chain(Some(0)).collect();
                let factory: IShellItemImageFactory = unsafe {
                    SHCreateItemFromParsingName(PCWSTR(path.as_ptr()), None::<&IBindCtx>)
                }
                .ok()?;
                unsafe { factory.GetImage(SIZE { cx: 64, cy: 64 }, SIIGBF_ICONONLY) }.ok()
            })?;
            encode_png(Bitmap(image))
        }
    }

    impl Drop for ComApartment {
        fn drop(&mut self) {
            unsafe { CoUninitialize() };
        }
    }

    struct Bitmap(HBITMAP);
    impl Drop for Bitmap {
        fn drop(&mut self) {
            let _ = unsafe { DeleteObject(HGDIOBJ(self.0.0)) };
        }
    }

    struct DeviceContext(HDC);
    impl Drop for DeviceContext {
        fn drop(&mut self) {
            let _ = unsafe { DeleteDC(self.0) };
        }
    }

    fn encode_png(image: Bitmap) -> Option<String> {
        let mut dimensions = BITMAP::default();
        let size = i32::try_from(size_of::<BITMAP>()).ok()?;
        let read = unsafe {
            GetObjectW(
                HGDIOBJ(image.0.0),
                size,
                Some((&mut dimensions as *mut BITMAP).cast::<c_void>()),
            )
        };
        let width = dimensions.bmWidth;
        let height = dimensions.bmHeight.unsigned_abs();
        if read != size || !(1..=128).contains(&width) || !(1..=128).contains(&height) {
            return None;
        }
        let dc = DeviceContext(unsafe { CreateCompatibleDC(None) });
        if dc.0.0.is_null() {
            return None;
        }

        let mut info = BITMAPINFO::default();
        info.bmiHeader.biSize =
            u32::try_from(size_of::<windows::Win32::Graphics::Gdi::BITMAPINFOHEADER>()).ok()?;
        info.bmiHeader.biWidth = width;
        info.bmiHeader.biHeight = -(height as i32);
        info.bmiHeader.biPlanes = 1;
        info.bmiHeader.biBitCount = 32;
        info.bmiHeader.biCompression = BI_RGB.0;
        let mut pixels = vec![0u8; width as usize * height as usize * 4];
        let rows = unsafe {
            GetDIBits(
                dc.0,
                image.0,
                0,
                height,
                Some(pixels.as_mut_ptr().cast::<c_void>()),
                &mut info,
                DIB_RGB_COLORS,
            )
        };
        if rows != height as i32 {
            return None;
        }
        let has_alpha = pixels.chunks_exact(4).any(|pixel| pixel[3] != 0);
        if !has_alpha && !pixels.iter().any(|value| *value != 0) {
            return None;
        }
        for pixel in pixels.chunks_exact_mut(4) {
            pixel.swap(0, 2);
            if !has_alpha {
                pixel[3] = 255;
            } else if pixel[3] != 0 && pixel[3] != 255 {
                let alpha = u16::from(pixel[3]);
                for channel in &mut pixel[..3] {
                    *channel = ((u16::from(*channel) * 255 + alpha / 2) / alpha).min(255) as u8;
                }
            }
        }
        let mut bytes = Vec::new();
        {
            let mut encoder = png::Encoder::new(&mut bytes, width as u32, height);
            encoder.set_color(png::ColorType::Rgba);
            encoder
                .write_header()
                .ok()?
                .write_image_data(&pixels)
                .ok()?;
        }
        Some(STANDARD.encode(bytes))
    }
}
