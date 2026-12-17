use serde::{Deserialize, Serialize};

#[derive(Deserialize, Serialize)]
pub struct InstalledApp {
    pub(crate) id: String,
    name: String,
}

#[cfg(windows)]
mod platform {
    use super::InstalledApp;
    use std::{
        collections::HashSet, env, os::windows::process::CommandExt, path::PathBuf,
        process::Command,
    };

    const CREATE_NO_WINDOW: u32 = 0x08000000;
    const SELECTED_ID: &str = "MY_WORKSPACE_SELECTED_APP_ID";
    const SCRIPT: &str = include_str!("installed_apps.ps1");

    fn run(selected: Option<&str>) -> Result<Vec<u8>, String> {
        let system =
            env::var_os("SystemRoot").ok_or("The Windows system folder is unavailable.")?;
        let shell = PathBuf::from(system).join("System32/WindowsPowerShell/v1.0/powershell.exe");
        let mut command = Command::new(shell);
        command
            .args([
                "-NoLogo",
                "-NoProfile",
                "-NonInteractive",
                "-Sta",
                "-Command",
                SCRIPT,
            ])
            .creation_flags(CREATE_NO_WINDOW)
            .env_remove(SELECTED_ID);
        if let Some(id) = selected {
            if !valid_id(id) {
                return Err("That installed app identifier is invalid.".into());
            }
            command.env(SELECTED_ID, id);
        }
        let output = command
            .output()
            .map_err(|_| "Could not start the Windows app catalog.")?;
        match output.status.code() {
            Some(0) => Ok(output.stdout),
            Some(4) => Err(
                "Windows no longer lists that app. Remove the shortcut and add it again.".into(),
            ),
            _ if selected.is_some() => Err("Windows could not launch that app.".into()),
            _ => Err("Could not read the Windows app catalog.".into()),
        }
    }

    fn valid_id(id: &str) -> bool {
        !id.trim().is_empty() && id.len() <= 2048 && !id.chars().any(char::is_control)
    }

    fn decode(output: &[u8]) -> Result<Vec<InstalledApp>, String> {
        let mut apps: Vec<InstalledApp> = serde_json::from_slice(output)
            .map_err(|_| "Windows returned an unreadable app catalog.")?;
        apps.retain(|app| valid_id(&app.id) && !app.name.trim().is_empty());
        apps.sort_by_cached_key(|app| (app.name.to_lowercase(), app.id.clone()));
        let mut ids = HashSet::new();
        apps.retain(|app| ids.insert(app.id.clone()));
        Ok(apps)
    }

    pub fn list() -> Result<Vec<InstalledApp>, String> {
        decode(&run(None)?)
    }

    pub fn launch(id: String) -> Result<(), String> {
        run(Some(&id)).map(|_| ())
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn validates_and_deduplicates_catalog() {
            let source = r#"[{"id":"z","name":"Zoom"},{"id":"a","name":"Alpha"},{"id":"a","name":"Alpha"},{"id":"","name":"Invalid"}]"#;
            let apps = decode(source.as_bytes()).unwrap();
            assert_eq!(apps.len(), 2);
            assert_eq!(apps[0].name, "Alpha");
            assert_eq!(apps[1].name, "Zoom");
        }

        #[test]
        fn rejects_empty_or_control_character_ids() {
            assert!(!valid_id(" "));
            assert!(!valid_id("app\n"));
            assert!(!valid_id(&"a".repeat(2049)));
            assert!(valid_id("Microsoft.Notepad!App"));
        }
    }
}

#[cfg(windows)]
pub(crate) fn catalog() -> Result<Vec<InstalledApp>, String> {
    platform::list()
}

#[tauri::command]
pub async fn list_installed_apps(
    icons: tauri::State<'_, crate::installed_icons::IconCatalog>,
) -> Result<Vec<InstalledApp>, String> {
    #[cfg(windows)]
    {
        let apps = tauri::async_runtime::spawn_blocking(catalog)
            .await
            .map_err(|_| "The Windows app catalog did not respond.".to_string())??;
        icons.remember(&apps);
        Ok(apps)
    }
    #[cfg(not(windows))]
    {
        let _ = icons;
        Err("The installed app picker is available on Windows.".into())
    }
}

#[tauri::command]
pub async fn launch_installed_app(app_id: String) -> Result<(), String> {
    #[cfg(windows)]
    {
        tauri::async_runtime::spawn_blocking(move || platform::launch(app_id))
            .await
            .map_err(|_| "Windows did not respond to the launch request.".to_string())?
    }
    #[cfg(not(windows))]
    {
        let _ = app_id;
        Err("Installed app launches are available on Windows.".into())
    }
}
