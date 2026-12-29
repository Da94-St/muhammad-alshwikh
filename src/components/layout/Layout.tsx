import { Outlet } from 'react-router-dom';
import { SiteBackground } from './SiteBackground';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { useScrollToTop } from '../../hooks/useScrollToTop';

export function Layout() {
  useScrollToTop();
  return (
    <div className="flex min-h-screen flex-col">
      <SiteBackground />
      <div className="relative z-20"><Navbar /></div>
      <main className="relative z-10 flex-1 pt-2">
        <Outlet />
      </main>
      <div className="relative z-10"><Footer /></div>
    </div>
  );
}
