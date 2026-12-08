import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import ProductCard from './ProductCard';
import { products, useShop } from '../shop';
import { reduceMotion } from '../motion';

const popular = products.filter(p => p.isPopular);

/** On desktop the section pins and the row of cards travels sideways with the scroll; on touch it is a native swipe row. */
export default function Popular() {
  const { t } = useShop();
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (reduceMotion()) return;
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        const el = track.current!;
        const distance = () => Math.max(0, el.scrollWidth - el.clientWidth);
        gsap.to(el.children, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: () => `+=${distance() + window.innerHeight * 0.3}`,
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="popular" ref={root} className="flex min-h-[100svh] flex-col justify-center overflow-hidden py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <h2 data-reveal className="font-display text-[clamp(1.9rem,5vw,4rem)] font-bold leading-none tracking-tight">
            {t.popular}
          </h2>
          <p data-reveal className="max-w-xs text-mute">
            {t.popularSub}
          </p>
        </div>
      </div>

      <div
        ref={track}
        className="no-scrollbar mx-auto mt-10 flex w-full max-w-7xl snap-x snap-mandatory gap-4 overflow-x-auto px-4 sm:gap-6 sm:px-6 lg:overflow-visible"
      >
        {popular.map(p => (
          <div key={p.id} className="w-[72vw] shrink-0 snap-start sm:w-[44vw] lg:w-[24rem]">
            <ProductCard p={p} />
          </div>
        ))}
      </div>
    </section>
  );
}
