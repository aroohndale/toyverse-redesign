import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ShopProvider } from './shop';
import { setupReveals, startSmoothScroll } from './motion';
import Header from './components/Header';
import Hero from './components/Hero';
import Collections from './components/Collections';
import Popular from './components/Popular';
import Catalog, { NEW_FILTER } from './components/Catalog';
import About from './components/About';
import Footer from './components/Footer';
import { CartDrawer, QuickView, Toast } from './components/Overlays';

export default function App() {
  const main = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const stop = startSmoothScroll();
    // Images load lazily and shift layout, so pinned sections re-measure once everything is in
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    return () => {
      stop();
      window.removeEventListener('load', refresh);
    };
  }, []);

  useGSAP(() => setupReveals(main.current!), { scope: main });

  return (
    <ShopProvider>
      <Header />
      <main ref={main}>
        <Hero onNews={() => setFilter(NEW_FILTER)} />
        <Collections onPick={setFilter} />
        <Popular />
        <Catalog filter={filter} setFilter={setFilter} />
        <About />
        <Footer />
      </main>
      <CartDrawer />
      <QuickView />
      <Toast />
    </ShopProvider>
  );
}
