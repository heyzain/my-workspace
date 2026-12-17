import { useEffect, useState } from 'react';
import { Dock } from './shell/Dock';
import { TitleBar } from './shell/TitleBar';
import { NavigationDialog } from './shell/NavigationDialog';
import { HomeView } from './home/HomeView';
import { PageHeading } from './ui/PageHeading';
import { pages, type Page, type Space } from './shell/navigation';
import '@fontsource/hanken-grotesk/latin-400.css';
import '@fontsource/hanken-grotesk/latin-500.css';
import '@fontsource/hanken-grotesk/latin-600.css';
import '@fontsource/hanken-grotesk/latin-700.css';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import './App.css';

export default function App() {
  const [space, setSpace] = useState<Space>('work');
  const [page, setPage] = useState<Page>('home');
  const [searchOpen, setSearchOpen] = useState(false);
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
  return (
    <div id="app">
      <TitleBar space={space} onSpaceChange={setSpace} onSearch={() => setSearchOpen(true)} />
      <main id="view" key={page}>
        {page === 'home' ? <HomeView space={space} onNavigate={setPage} /> :
          <section className="pg col"><PageHeading title={pages[page].label} />
            <div className="empty">{pages[page].summary}</div>
          </section>}
      </main>
      <div className="fade" aria-hidden="true" />
      <Dock page={page} onNavigate={setPage} inboxCount={space === 'work' ? 2 : 1} />
      {searchOpen && <NavigationDialog onClose={() => setSearchOpen(false)} onNavigate={setPage} />}
    </div>
  );
}
