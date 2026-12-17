import { invoke, isTauri } from '@tauri-apps/api/core';

export interface InstalledApp { id: string; name: string }

export function listInstalledApps() {
  if (!isTauri()) return Promise.reject('Open My Workspace on Windows to browse your installed apps.');
  return invoke<InstalledApp[]>('list_installed_apps');
}

export function launchInstalledApp(appId: string) {
  if (!isTauri()) return Promise.reject('Open My Workspace on Windows to launch an installed app.');
  return invoke<void>('launch_installed_app', { appId });
}
