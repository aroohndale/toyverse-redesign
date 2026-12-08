import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { config, formatPrice, img, pick, products, useShop } from '../shop';
import { lockScroll, reduceMotion } from '../motion';
import { Cart, Close, Telegram, WhatsApp } from './Icons';

function useEscape(open: boolean, close: () => void) {
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeRef.current();
    window.addEventListener('keydown', onKey);
    return () => {
      lockScroll(false);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);
}

export function CartDrawer() {
  const { t, lang, cart, setQty, cartOpen, setCartOpen } = useShop();
  const [wrap, setWrap] = useState(false);
  const close = () => setCartOpen(false);
  useEscape(cartOpen, close);

  const lines = cart.map(l => ({ ...l, p: products.find(p => p.id === l.id)! })).filter(l => l.p);
  const total = lines.reduce((s, l) => s + l.p.price * l.qty, 0) + (wrap && lines.length ? config.giftWrapPrice : 0);

  const message = [
    lang === 'uz' ? 'Assalomu alaykum! Buyurtma bermoqchiman:' : 'Здравствуйте! Хочу заказать:',
    ...lines.map(l => `• ${pick(l.p, 'name', lang)} × ${l.qty} — ${formatPrice(l.p.price * l.qty, lang)}`),
    wrap ? `• ${t.giftWrap} — ${formatPrice(config.giftWrapPrice, lang)}` : '',
    `${t.total}: ${formatPrice(total, lang)}`,
  ]
    .filter(Boolean)
    .join('\n');
  const text = encodeURIComponent(message);

  return (
    <div className={`fixed inset-0 z-50 ${cartOpen ? '' : 'pointer-events-none'}`} aria-hidden={!cartOpen}>
      <div onClick={close} className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-500 ${cartOpen ? 'opacity-100' : 'opacity-0'}`} />
      <aside
        role="dialog"
        aria-label={t.cart}
        className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-line bg-[#0c0c0c] transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${
          cartOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-line p-5">
          <h2 className="font-display text-xl font-bold">{t.cart}</h2>
          <button onClick={close} className="grid size-9 place-items-center rounded-full border border-line hover:bg-white/10" aria-label={t.close}>
            <Close className="size-4" />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="grid flex-1 place-items-center p-8 text-center text-mute">
            <div>
              <Cart className="mx-auto mb-4 size-10 opacity-40" />
              {t.empty}
            </div>
          </div>
        ) : (
          <>
            <ul className="flex-1 space-y-4 overflow-y-auto p-5" data-lenis-prevent>
              {lines.map(l => (
                <li key={l.id} className="flex gap-4">
                  <img src={img(l.p.images[0])} alt="" className="size-20 shrink-0 rounded-2xl object-cover" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="truncate font-semibold">{pick(l.p, 'name', lang)}</p>
                    <p className="text-sm text-mute">{formatPrice(l.p.price, lang)}</p>
                    <div className="mt-auto flex w-fit items-center rounded-full border border-line">
                      <button onClick={() => setQty(l.id, l.qty - 1)} className="size-8 text-lg" aria-label="−">
                        −
                      </button>
                      <span className="w-6 text-center text-sm">{l.qty}</span>
                      <button onClick={() => setQty(l.id, l.qty + 1)} disabled={l.qty >= l.p.stock} className="size-8 text-lg disabled:opacity-30" aria-label="+">
                        +
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="space-y-4 border-t border-line p-5">
              {config.giftWrapEnabled && (
                <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
                  <span>
                    {t.giftWrap} <span className="text-mute">+{formatPrice(config.giftWrapPrice, lang)}</span>
                  </span>
                  <input type="checkbox" checked={wrap} onChange={e => setWrap(e.target.checked)} className="size-5 accent-white" />
                </label>
              )}
              <div className="flex items-baseline justify-between">
                <span className="text-mute">{t.total}</span>
                <span className="font-display text-2xl font-bold">{formatPrice(total, lang)}</span>
              </div>
              <a
                href={`https://t.me/${config.sellerTelegram}?text=${text}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 rounded-full bg-white py-3.5 font-semibold text-black transition-transform active:scale-[0.98]"
              >
                <Telegram className="size-5" /> {t.orderTg}
              </a>
              <a
                href={`https://wa.me/${config.whatsappPhone}?text=${text}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 rounded-full border border-line py-3.5 font-semibold transition-colors hover:bg-white/10"
              >
                <WhatsApp className="size-5" /> {t.orderWa}
              </a>
              <p className="text-center text-xs text-mute">{t.orderHint}</p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

export function QuickView() {
  const { t, lang, quickView: p, setQuickView, add } = useShop();
  const [active, setActive] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const close = () => setQuickView(null);
  useEscape(!!p, close);

  useEffect(() => {
    setActive(0);
    if (p && panel.current && !reduceMotion()) {
      gsap.fromTo(panel.current, { autoAlpha: 0, y: 40, scale: 0.97 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: 'expo.out' });
    }
  }, [p]);

  if (!p) return null;
  const name = pick(p, 'name', lang);
  const desc = pick(p, 'description', lang);

  return (
    <div className="fixed inset-0 z-50 grid place-items-end sm:place-items-center sm:p-6" role="dialog" aria-modal aria-label={name}>
      <div onClick={close} className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        ref={panel}
        data-lenis-prevent
        className="relative grid max-h-[92svh] w-full max-w-4xl overflow-y-auto rounded-t-3xl border border-line bg-[#0c0c0c] sm:rounded-3xl md:grid-cols-2"
      >
        <button onClick={close} className="absolute right-4 top-4 z-10 grid size-9 place-items-center rounded-full bg-black/50 backdrop-blur hover:bg-black/80" aria-label={t.close}>
          <Close className="size-4" />
        </button>
        <div className="p-3">
          <img src={img(p.images[active])} alt={name} className="aspect-[4/5] w-full rounded-2xl object-cover" />
          {p.images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {p.images.map((src, i) => (
                <button
                  key={src}
                  onClick={() => setActive(i)}
                  className={`size-16 overflow-hidden rounded-xl border-2 transition-colors ${i === active ? 'border-white' : 'border-transparent opacity-60'}`}
                >
                  <img src={img(src)} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-col p-6 sm:p-8">
          <div className="flex flex-wrap gap-1.5">
            {p.isNew && <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold uppercase text-black">{t.isNew}</span>}
            {p.isPopular && <span className="rounded-full border border-line px-2.5 py-1 text-[10px] font-bold uppercase">{t.hit}</span>}
          </div>
          <h2 className="mt-4 font-display text-3xl font-bold leading-tight">{name}</h2>
          <p className="mt-4 font-display text-2xl">{formatPrice(p.price, lang)}</p>
          <dl className="mt-6 space-y-2 border-t border-line pt-6 text-sm">
            {p.size && (
              <div className="flex justify-between">
                <dt className="text-mute">{t.size}</dt>
                <dd>{p.size}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-mute">{t.inStock}</dt>
              <dd>{p.stock}</dd>
            </div>
          </dl>
          {desc && <p className="mt-6 whitespace-pre-line text-mute">{desc}</p>}
          <button
            onClick={() => {
              add(p.id);
              close();
            }}
            className="mt-8 flex items-center justify-center gap-2 rounded-full bg-white py-4 font-semibold text-black transition-transform active:scale-[0.98] md:mt-auto"
          >
            <Cart className="size-5" /> {t.toCart}
          </button>
        </div>
      </div>
    </div>
  );
}

export function Toast() {
  const { toast } = useShop();
  // Keep the last message on screen while the pill fades out
  const last = useRef(toast);
  if (toast) last.current = toast;
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black shadow-2xl transition-all duration-500 ${
        toast ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
      }`}
    >
      {last.current}
    </div>
  );
}
