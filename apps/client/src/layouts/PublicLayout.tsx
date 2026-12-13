import { Outlet } from 'react-router';
import { Header } from '../components/public/Header';
import { Footer } from '../components/public/Footer';
import { GaushalaChatWidget } from '../components/public/GaushalaChatWidget';

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory text-earth">
      <Header />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <GaushalaChatWidget />
    </div>
  );
}
