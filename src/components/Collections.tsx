import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import ScrollVelocity from './rb/ScrollVelocity';
import { categories, img, pick, products, useShop } from '../shop';
import { reduceMotion, scrollToId } from '../motion';
import { Arrow, Star } from './Icons';

const MARQUEE = {
  ru: ['Конструкторы', 'Formula 1', 'Фигурки', 'Декор', 'Подарки'],
  uz: ['Konstruktorlar', 'Formula 1', 'Figurkalar', 'Dekor', 'Sovg‘alar'],
};

export default function Collections({ onPick }: { onPick: (slug: string) => void }) {
  const { t, lang } = useShop();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (reduceMotion()) return;
      // Each card image drifts against the scroll for a layered parallax
      gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach(el => {
        gsap.fromTo(
          el,
          { yPercent: -8 },
          { yPercent: 8, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1 } }
        );
      });
    },
    { scope: root }
  );

  const countOf = (id: number) => products.filter(p => p.categoryId === id).length;

  return (
    <section id="collections" ref={root} className="pb-24 sm:pb-32">
      <div className="border-y border-line py-5">
        <ScrollVelocity
          texts={[
            <span key="m" className="flex items-center">
              {MARQUEE[lang].map(w => (
                <span key={w} className="flex items-center">
                  <span className="px-6">{w}</span>
                  <Star className="size-4 text-accent" />
                </span>
              ))}
            </span>,
          ]}
          velocity={40}
          numCopies={4}
          fontSize="clamp(1.5rem, 4vw, 3.25rem)"
          fontWeight={700}
          className="font-display uppercase tracking-tight"
          fadeEdges
        />
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 sm:pt-32">
        <h2 data-reveal className="font-display text-[clamp(1.9rem,5vw,4rem)] font-bold leading-none tracking-tight">
          {t.pickCollection}
        </h2>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:grid-rows-2">
          {categories.map((c, i) => (
            renderCard(c, i === 0, i === 3, countOf(c.id))
          ))}
        </div>
      </div>
    </section>
  );

  function renderCard(c: (typeof categories)[number], big: boolean, wide: boolean, count: number) {
    const name = pick(c, 'name', lang);
    const desc = pick(c, 'description', lang);
    return (
      <button
        key={c.id}
        data-reveal
        onClick={() => {
          onPick(c.slug);
          scrollToId('arrivals');
        }}
        className={`group relative overflow-hidden rounded-3xl border border-line bg-panel text-left ${
          big ? 'col-span-2 aspect-[4/3] lg:row-span-2 lg:aspect-auto' : wide ? 'col-span-2 aspect-[2/1] lg:aspect-auto' : 'aspect-square lg:aspect-auto lg:min-h-64'
        }`}
      >
        <div className="absolute inset-[-10%_0]">
          <img
            data-parallax
            src={img(c.image)}
            alt=""
            loading="lazy"
            className="size-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.06]"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
        <span className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white text-black transition-transform duration-500 group-hover:rotate-45 sm:right-5 sm:top-5 sm:size-11">
          <Arrow className="size-4" />
        </span>
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
          <h3 className={`font-display font-bold leading-tight text-balance ${big ? 'text-2xl sm:text-4xl' : 'text-[13px] sm:text-xl'}`}>{name}</h3>
          {(desc || count > 0) && <p className="mt-1 text-xs text-white/65 sm:text-sm">{desc || `${count} ${t.items}`}</p>}
        </div>
      </button>
    );
  }
}
