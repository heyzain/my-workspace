import type { ReactNode } from 'react';

export function PageHeading({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return <header className="pghd">
    <div><h1 className="ser ttl">{title}</h1>{subtitle && <p className="sub">{subtitle}</p>}</div>
    {actions && <div className="hact">{actions}</div>}
  </header>;
}
