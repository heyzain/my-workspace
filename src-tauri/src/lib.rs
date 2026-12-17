mod installed_apps;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            installed_apps::list_installed_apps,
            installed_apps::launch_installed_app
        ])
        .run(tauri::generate_context!())
        .expect("error while running My Workspace");
}
