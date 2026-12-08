import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import Galaxy from './rb/Galaxy';
import SplitText from './rb/SplitText/SplitText';
import Magnet from './rb/Magnet/Magnet';
import StarParticles from './StarParticles';
import { categories, config, pick, products, useShop } from '../shop';
import { reduceMotion, scrollToId } from '../motion';

export default function Hero({ onNews }: { onNews: () => void }) {
  const { t, lang } = useShop();
  const root = useRef<HTMLElement>(null);
  const lines = pick(config, 'heroTitle', lang).split('\n');
  const subtitle = pick(config, 'heroSubtitle', lang);

  useGSAP(
    () => {
      if (reduceMotion()) return;
      gsap.from('[data-hero-fade]', { autoAlpha: 0, y: 24, duration: 1.1, stagger: 0.1, delay: 0.9 });
      // The stage drifts and dims as the hero scrolls away
      gsap.to('[data-hero-stage]', {
        yPercent: 18,
        autoAlpha: 0.2,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 1 },
      });
    },
    { scope: root, dependencies: [lang], revertOnUpdate: true }
  );

  return (
    <section id="top" ref={root} className="relative flex min-h-[100svh] items-end overflow-hidden pb-14 pt-28 sm:pb-20">
      <div data-hero-stage className="absolute inset-0">
        <Galaxy
          density={0.8}
          opacity={0.55}
          glowIntensity={0.35}
          saturation={0}
          hueShift={0}
          twinkleIntensity={0.5}
          rotationSpeed={0.04}
          starSpeed={0.3}
          speed={0.6}
          mouseRepulsion
          repulsionStrength={1.6}
          clickWarp={false}
          disableAnimation={reduceMotion()}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
      </div>

      <StarParticles
        scrollTarget={root}
        className="pointer-events-none absolute inset-x-0 top-16 h-[44svh] w-full lg:inset-x-auto lg:right-0 lg:top-0 lg:h-full lg:w-[50%]"
      />

      <div className="pointer-events-none relative mx-auto w-full max-w-7xl px-4 sm:px-6">
        <p data-hero-fade className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-white/5 px-3 py-1 text-xs font-medium text-mute backdrop-blur">
          <span className="size-1.5 animate-pulse rounded-full bg-accent" />
          {pick(config, 'slogan', lang)}
        </p>

        <h1 className="font-display text-[clamp(2rem,7.4vw,7.25rem)] font-bold uppercase leading-[0.95] tracking-[-0.03em]">
          {lines.map((line, i) => (
            <SplitText
              key={`${lang}-${i}`}
              text={line}
              tag="span"
              className={`block ${i === 1 ? 'text-white/40' : ''}`}
              splitType="chars"
              textAlign="left"
              delay={28}
              duration={1.1}
              trigger="load"
              mask
            />
          ))}
        </h1>

        <div className="mt-8 flex flex-col gap-8 sm:mt-10 md:flex-row md:items-end md:justify-between">
          <p data-hero-fade className="max-w-md text-base leading-relaxed text-mute sm:text-lg">
            {subtitle}
          </p>

          <div data-hero-fade className="pointer-events-auto flex flex-wrap gap-3">
            <Magnet padding={60} magnetStrength={4}>
              <button
                onClick={() => scrollToId('collections')}
                className="rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-black transition-transform active:scale-95"
              >
                {t.catalog}
              </button>
            </Magnet>
            <Magnet padding={60} magnetStrength={4}>
              <button
                onClick={() => {
                  onNews();
                  scrollToId('arrivals');
                }}
                className="rounded-full border border-white/20 px-6 py-3.5 text-sm font-semibold backdrop-blur transition-colors hover:bg-white/10 active:scale-95"
              >
                {t.news}
              </button>
            </Magnet>
          </div>
        </div>

        <dl data-hero-fade className="mt-12 grid max-w-xl grid-cols-3 gap-4 border-t border-line pt-6 text-sm">
          <Stat value={String(products.length)} label={lang === 'uz' ? 'mahsulot' : 'товаров'} />
          <Stat value={String(categories.length)} label={lang === 'uz' ? 'kolleksiya' : 'коллекции'} />
          <Stat value="UZ" label={lang === 'uz' ? 'bo‘ylab yetkazish' : 'доставка по стране'} />
        </dl>
      </div>
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <dt className="font-display text-2xl font-bold sm:text-3xl">{value}</dt>
      <dd className="mt-1 text-xs text-mute">{label}</dd>
    </div>
  );
}
