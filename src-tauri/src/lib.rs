mod installed_apps;
mod installed_icons;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(installed_icons::IconCatalog::default())
        .invoke_handler(tauri::generate_handler![
            installed_apps::list_installed_apps,
            installed_apps::launch_installed_app,
            installed_icons::get_installed_app_icons
        ])
        .run(tauri::generate_context!())
        .expect("error while running My Workspace");
}
