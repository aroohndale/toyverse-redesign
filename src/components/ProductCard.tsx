import GlareHover from './rb/GlareHover';
import { formatPrice, img, pick, useShop, type Product } from '../shop';
import { Cart } from './Icons';

export default function ProductCard({ p, className = '' }: { p: Product; className?: string }) {
  const { t, lang, add, setQuickView } = useShop();
  const name = pick(p, 'name', lang);

  return (
    <article className={`group flex flex-col ${className}`}>
      <button onClick={() => setQuickView(p)} className="block w-full text-left" aria-label={`${t.more}: ${name}`}>
        <GlareHover
          width="100%"
          height="auto"
          background="#111"
          borderRadius="24px"
          borderColor="rgba(255,255,255,0.08)"
          glareOpacity={0.35}
          glareSize={240}
          variant="sheen"
          className="w-full"
        >
          <div className="relative aspect-[4/5] w-full overflow-hidden">
            <img
              src={img(p.images[0])}
              alt={name}
              loading="lazy"
              className="size-full object-cover transition-transform duration-[1.1s] ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-105"
            />
            {p.images[1] && (
              <img
                src={img(p.images[1])}
                alt=""
                loading="lazy"
                className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100"
              />
            )}
            <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
              {p.isNew && <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-black">{t.isNew}</span>}
              {p.isPopular && (
                <span className="rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide backdrop-blur">{t.hit}</span>
              )}
            </div>
          </div>
        </GlareHover>
      </button>

      <div className="mt-4 flex items-end justify-between gap-2 px-1">
        <div className="min-w-0">
          <h3 className="truncate font-semibold">{name}</h3>
          {p.size && <p className="mt-0.5 text-xs text-mute">{p.size}</p>}
          <p className="mt-2 whitespace-nowrap font-display text-[13px] font-bold tracking-tight sm:text-lg">{formatPrice(p.price, lang)}</p>
        </div>
        <button
          onClick={() => add(p.id)}
          className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-black sm:size-11 transition-transform hover:scale-110 active:scale-95"
          aria-label={`${t.toCart}: ${name}`}
        >
          <Cart className="size-[18px]" />
        </button>
      </div>
    </article>
  );
}
