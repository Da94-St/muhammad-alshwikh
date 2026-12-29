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
      <Navbar />
      <main className="flex-1 pt-2">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
