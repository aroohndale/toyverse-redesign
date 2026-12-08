import { useEffect, useState } from 'react';
import { config, useShop } from '../shop';
import { scrollToId } from '../motion';
import { Cart, Star, Telegram } from './Icons';

export const SECTIONS = ['collections', 'popular', 'arrivals', 'about', 'contacts'];

export default function Header() {
  const { t, lang, setLang, cart, setCartOpen } = useShop();
  const [scrolled, setScrolled] = useState(false);
  const count = cart.reduce((s, l) => s + l.qty, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background,border-color] duration-500 ${
        scrolled ? 'border-b border-line bg-ink/75 backdrop-blur-xl' : 'border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <a href="#top" onClick={e => (e.preventDefault(), scrollToId('top'))} className="flex items-center gap-2 font-display text-[15px] font-bold tracking-tight">
          <Star className="size-3.5 transition-transform duration-700 hover:rotate-180" />
          TOYVERSE<span className="text-xs font-normal text-mute">.UZ</span>
        </a>

        <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Main">
          {SECTIONS.map((id, i) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={e => (e.preventDefault(), scrollToId(id))}
              className="rounded-full px-3 py-1.5 text-sm text-mute transition-colors hover:bg-white/5 hover:text-white"
            >
              {t.nav[i]}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <div className="flex rounded-full border border-line p-0.5 text-xs font-semibold" role="group" aria-label={t.lang}>
            {(['ru', 'uz'] as const).map(l => (
              <button
                key={l}
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`rounded-full px-2.5 py-1 uppercase transition-colors ${lang === l ? 'bg-white text-black' : 'text-mute hover:text-white'}`}
              >
                {l}
              </button>
            ))}
          </div>

          <button
            onClick={() => setCartOpen(true)}
            className="relative grid size-9 place-items-center rounded-full border border-line transition-colors hover:bg-white/10"
            aria-label={t.cart}
          >
            <Cart className="size-[18px]" />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-accent text-[10px] font-bold">{count}</span>
            )}
          </button>

          <a
            href={config.telegramChannelUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-semibold transition-colors hover:bg-white hover:text-black sm:flex"
          >
            <Telegram className="size-4" /> Telegram
          </a>
        </div>
      </div>
    </header>
  );
}
