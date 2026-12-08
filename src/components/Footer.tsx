import Magnet from './rb/Magnet/Magnet';
import { config, pick, useShop } from '../shop';
import { scrollToId } from '../motion';
import { SECTIONS } from './Header';
import { Instagram, Phone, Star, Telegram, WhatsApp } from './Icons';

const phoneLabel = config.phone.replace(/^(\+998)(\d{2})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3 $4 $5');

export default function Footer() {
  const { t, lang } = useShop();
  const links = [
    { href: config.telegramChannelUrl, label: 'Telegram', Icon: Telegram },
    { href: config.instagramUrl, label: 'Instagram', Icon: Instagram },
    { href: `https://wa.me/${config.whatsappPhone}`, label: 'WhatsApp', Icon: WhatsApp },
  ];

  return (
    <footer id="contacts" className="relative overflow-hidden border-t border-line">
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32">
        <h2 data-reveal className="max-w-4xl font-display text-[clamp(2rem,6vw,5.5rem)] font-bold leading-[0.95] tracking-tight">
          {pick(config, 'socialTitle', lang)}
        </h2>
        <p data-reveal className="mt-6 max-w-lg text-lg text-mute">
          {pick(config, 'socialText', lang)}
        </p>

        <div data-reveal className="mt-10 flex flex-wrap gap-3">
          {links.map(({ href, label, Icon }) => (
            <Magnet key={label} padding={50} magnetStrength={5}>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 rounded-full border border-line px-6 py-3.5 font-semibold transition-colors hover:bg-white hover:text-black"
              >
                <Icon className="size-5" /> {label}
              </a>
            </Magnet>
          ))}
        </div>

        <div className="mt-24 grid gap-10 border-t border-line pt-10 text-sm sm:grid-cols-3">
          <div>
            <p className="flex items-center gap-2 font-display font-bold">
              <Star className="size-3.5" /> TOYVERSE.UZ
            </p>
            <p className="mt-3 max-w-xs text-mute">{pick(config, 'slogan', lang)}</p>
          </div>
          <nav className="flex flex-col gap-2" aria-label="Footer">
            {SECTIONS.slice(0, 4).map((id, i) => (
              <a key={id} href={`#${id}`} onClick={e => (e.preventDefault(), scrollToId(id))} className="w-fit text-mute transition-colors hover:text-white">
                {t.nav[i]}
              </a>
            ))}
          </nav>
          <div className="flex flex-col gap-2">
            <p className="font-semibold">{t.contacts}</p>
            <a href={`tel:${config.phone}`} className="flex w-fit items-center gap-2 text-mute hover:text-white">
              <Phone className="size-4" /> {phoneLabel}
            </a>
            <a href={`https://t.me/${config.sellerTelegram}`} target="_blank" rel="noreferrer" className="flex w-fit items-center gap-2 text-mute hover:text-white">
              <Telegram className="size-4" /> @{config.sellerTelegram}
            </a>
          </div>
        </div>

        <p className="mt-12 text-xs text-mute">
          © {new Date().getFullYear()} TOYVERSE.UZ. {t.rights}
        </p>
      </div>

      <p aria-hidden className="pointer-events-none select-none text-center font-display text-[11.5vw] font-bold leading-[0.8] tracking-tighter text-white/[0.04]">
        TOYVERSE
      </p>
    </footer>
  );
}
