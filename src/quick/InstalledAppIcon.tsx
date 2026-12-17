import { useEffect, useRef, useState, type ReactNode } from 'react';
import { requestIcon, useNativeIcon } from './nativeIcons';

export function InstalledAppIcon({ id, fallback }: { id?: string; fallback: ReactNode }) {
  const source = useNativeIcon(id);
  const [broken, setBroken] = useState<string>();
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!id || source) return;
    const element = ref.current;
    if (!element || !('IntersectionObserver' in window)) {
      requestIcon(id);
      return;
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        requestIcon(id);
      }
    }, { rootMargin: '72px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, [id, source]);

  if (!id) return <>{fallback}</>;
  return <span ref={ref} className="windows-app-art" aria-hidden="true">
    {source && broken !== source ? <img alt="" data-native-app-icon="" className="windows-app-icon" src={source}
      draggable={false} onError={() => setBroken(source)} /> : fallback}
  </span>;
}
