import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import ProductCard from './ProductCard';
import { categories, config, pick, products, useShop } from '../shop';
import { reduceMotion } from '../motion';
import { Telegram } from './Icons';

export const NEW_FILTER = 'new';

export default function Catalog({ filter, setFilter }: { filter: string; setFilter: (f: string) => void }) {
  const { t, lang } = useShop();
  const grid = useRef<HTMLDivElement>(null);

  const list = products.filter(p => (filter === 'all' ? true : filter === NEW_FILTER ? p.isNew : p.categorySlug === filter));
  const chips = [
    { id: 'all', label: t.all, n: products.length },
    { id: NEW_FILTER, label: t.news, n: products.filter(p => p.isNew).length },
    ...categories.map(c => ({ id: c.slug, label: pick(c, 'name', lang), n: products.filter(p => p.categorySlug === c.slug).length })),
  ];

  useGSAP(
    () => {
      if (reduceMotion() || !grid.current) return;
      gsap.fromTo(grid.current.children, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.05 });
    },
    { dependencies: [filter], scope: grid }
  );

  return (
    <section id="arrivals" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32">
      <h2 data-reveal className="font-display text-[clamp(1.9rem,5vw,4rem)] font-bold leading-none tracking-tight">
        {t.arrivals}
      </h2>

      <div data-reveal className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist">
        {chips.map(c => (
          <button
            key={c.id}
            role="tab"
            aria-selected={filter === c.id}
            onClick={() => setFilter(c.id)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
              filter === c.id ? 'border-white bg-white text-black' : 'border-line text-mute hover:border-white/30 hover:text-white'
            }`}
          >
            {c.label} <span className="opacity-50">{c.n}</span>
          </button>
        ))}
      </div>

      {list.length > 0 ? (
        <div ref={grid} className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {list.map(p => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      ) : (
        <div ref={grid} className="mt-10 flex flex-col items-start gap-5 rounded-3xl border border-dashed border-line p-8 sm:p-12">
          <p className="max-w-lg text-lg text-mute">{t.soon}</p>
          <a
            href={config.telegramChannelUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black"
          >
            <Telegram className="size-4" /> @toyverseuz
          </a>
        </div>
      )}
    </section>
  );
}
