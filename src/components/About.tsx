import ScrollReveal from './rb/ScrollReveal';
import SpotlightCard from './rb/SpotlightCard';
import { config, pick, useShop } from '../shop';
import { Bolt, Gift, Truck } from './Icons';

const FEATURE_ICONS = [Truck, Gift, Bolt];

export default function About() {
  const { t, lang } = useShop();

  return (
    <section id="about" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32">
      <p data-reveal className="mb-6 text-sm font-semibold uppercase tracking-[0.2em] text-accent">
        {pick(config, 'aboutTitle', lang)}
      </p>
      <ScrollReveal
        key={lang}
        baseOpacity={0.12}
        blurStrength={6}
        baseRotation={2}
        textClassName="!font-display !text-[clamp(1.4rem,3.4vw,2.9rem)] !font-semibold !leading-[1.25] tracking-tight"
        containerClassName="!m-0"
      >
        {pick(config, 'aboutText', lang)}
      </ScrollReveal>

      <div className="mt-16 grid gap-4 md:grid-cols-3">
        {t.feat.map(([title, text], i) => {
          const Icon = FEATURE_ICONS[i];
          return (
            <div data-reveal key={title}>
              <SpotlightCard className="h-full !p-7" spotlightColor="rgba(255,255,255,0.22)" intensity={0.2}>
                <Icon className="size-7" />
                <h3 className="mt-8 font-display text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mute">
                  {i === 1 && config.giftWrapEnabled ? `${text} +${config.giftWrapPrice.toLocaleString('ru-RU')} ${t.sum}` : text}
                </p>
              </SpotlightCard>
            </div>
          );
        })}
      </div>
    </section>
  );
}
