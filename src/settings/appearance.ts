import { useLayoutEffect } from 'react';
import { useLocalRecord } from '../storage/useLocalRecord';

export const accents = ['#FF6A3D', '#E0A21B', '#4A7BFF', '#E0528A'] as const;
export const themes = ['auto', 'light', 'dark'] as const;
type Appearance = { theme: typeof themes[number]; accent: typeof accents[number] };

function decode(value: unknown): Appearance | undefined {
  if (typeof value !== 'object' || value === null || !('theme' in value) || !('accent' in value)) return;
  const theme = themes.find(item => item === value.theme);
  const accent = accents.find(item => item === value.accent);
  if (theme && accent) return { theme, accent };
}

export function useAppearance() {
  const appearance = useLocalRecord<Appearance>({ key: 'my-workspace.appearance.v1', decode,
    seed: () => ({ theme: 'auto', accent: '#FF6A3D' }),
    errorMessage: 'Appearance could not be saved. Existing settings have not been overwritten.' });
  const { theme, accent } = appearance.state;
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (theme === 'auto') delete root.dataset.theme;
    else root.dataset.theme = theme;
    root.style.setProperty('--acc', accent);
  }, [theme, accent]);
  return appearance;
}

export type AppearanceFlow = ReturnType<typeof useAppearance>;
