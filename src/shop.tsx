import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import data from './shop-data.json';

// Images and texts stay on the original shop; this file only reshapes its data.
export const ORIGIN = 'https://toyverse-uz-shop.fly.dev';
export const img = (path: string) => (path.startsWith('http') ? path : ORIGIN + path);

export type Lang = 'ru' | 'uz';
export type Product = (typeof data.products)[number];
export type Category = (typeof data.config.categories)[number];

export const config = data.config;
export const products = data.products.filter(p => !p.isHidden);
export const categories = [...config.categories].sort((a, b) => a.sort - b.sort);

const UI = {
  ru: {
    nav: ['Коллекции', 'Популярное', 'Каталог', 'О магазине', 'Контакты'],
    catalog: 'Смотреть каталог',
    news: 'Новинки',
    pickCollection: 'Выбери свою коллекцию',
    popular: 'Популярное',
    popularSub: 'То, что чаще всего выбирают для коллекции и в подарок.',
    arrivals: 'Каталог',
    soon: 'Товары этой коллекции скоро появятся. Подпишись на Telegram, чтобы не пропустить.',
    all: 'Все',
    more: 'Подробнее',
    toCart: 'В корзину',
    added: 'Добавлено в корзину',
    inStock: 'В наличии',
    size: 'Размер',
    cart: 'Корзина',
    empty: 'Корзина пуста. Загляни в каталог — там много интересного.',
    total: 'Итого',
    giftWrap: 'Подарочная упаковка',
    orderTg: 'Заказать в Telegram',
    orderWa: 'Заказать в WhatsApp',
    orderHint: 'Продавец подтвердит наличие, доставку и оплату.',
    hit: 'Хит продаж',
    isNew: 'Новинка',
    sum: 'сум',
    items: 'товаров',
    feat: [
      ['Доставка по Узбекистану', 'Сроки и стоимость продавец сообщит при подтверждении заказа.'],
      ['Подарочная упаковка', 'Упакуем красиво — достаточно отметить при заказе.'],
      ['Заказ в один клик', 'Telegram или WhatsApp: без регистрации и сложных форм.'],
    ],
    contacts: 'Контакты',
    phone: 'Телефон',
    rights: 'Все права защищены.',
    close: 'Закрыть',
    lang: 'Язык',
  },
  uz: {
    nav: ['Kolleksiyalar', 'Ommabop', 'Katalog', 'Do‘kon haqida', 'Kontaktlar'],
    catalog: 'Katalogni ko‘rish',
    news: 'Yangiliklar',
    pickCollection: 'Kolleksiyangizni tanlang',
    popular: 'Ommabop',
    popularSub: 'Kolleksiya va sovg‘a uchun eng ko‘p tanlanadigan buyumlar.',
    arrivals: 'Katalog',
    soon: 'Bu kolleksiya mahsulotlari tez orada chiqadi. O‘tkazib yubormaslik uchun Telegram’ga obuna bo‘ling.',
    all: 'Hammasi',
    more: 'Batafsil',
    toCart: 'Savatga',
    added: 'Savatga qo‘shildi',
    inStock: 'Mavjud',
    size: 'O‘lcham',
    cart: 'Savat',
    empty: 'Savat bo‘sh. Katalogga qarang — qiziq narsalar ko‘p.',
    total: 'Jami',
    giftWrap: 'Sovg‘a qadoqlash',
    orderTg: 'Telegram orqali buyurtma',
    orderWa: 'WhatsApp orqali buyurtma',
    orderHint: 'Sotuvchi mavjudligi, yetkazish va to‘lovni tasdiqlaydi.',
    hit: 'Xit savdo',
    isNew: 'Yangi',
    sum: 'so‘m',
    items: 'ta mahsulot',
    feat: [
      ['O‘zbekiston bo‘ylab yetkazish', 'Muddat va narxni sotuvchi buyurtmani tasdiqlashda aytadi.'],
      ['Sovg‘a qadoqlash', 'Chiroyli qadoqlaymiz — buyurtmada belgilash kifoya.'],
      ['Bir bosishda buyurtma', 'Telegram yoki WhatsApp: ro‘yxatdan o‘tmasdan.'],
    ],
    contacts: 'Kontaktlar',
    phone: 'Telefon',
    rights: 'Barcha huquqlar himoyalangan.',
    close: 'Yopish',
    lang: 'Til',
  },
};

export type UIText = (typeof UI)['ru'];

/** Picks the Uzbek field when it exists, falling back to Russian like the original site. */
export function pick<T extends Record<string, unknown>>(obj: T, key: string, lang: Lang): string {
  const uz = obj[`${key}Uz`];
  if (lang === 'uz' && typeof uz === 'string' && uz.trim()) return uz;
  return String(obj[key] ?? '');
}

export const formatPrice = (n: number, lang: Lang) =>
  `${new Intl.NumberFormat('ru-RU').format(n).replace(/ /g, ' ')} ${UI[lang].sum}`;

type CartLine = { id: number; qty: number };

type ShopState = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: UIText;
  cart: CartLine[];
  add: (id: number) => void;
  setQty: (id: number, qty: number) => void;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  quickView: Product | null;
  setQuickView: (p: Product | null) => void;
  toast: string;
};

const ShopContext = createContext<ShopState | null>(null);

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage can be unavailable in private mode */
  }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => load<Lang>('tv-lang', 'ru'));
  const [cart, setCart] = useState<CartLine[]>(() => load<CartLine[]>('tv-cart', []));
  const [cartOpen, setCartOpen] = useState(false);
  const [quickView, setQuickView] = useState<Product | null>(null);
  const [toast, setToast] = useState('');

  useEffect(() => save('tv-cart', cart), [cart]);
  useEffect(() => {
    save('tv-lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(''), 2200);
    return () => clearTimeout(id);
  }, [toast]);

  const value = useMemo<ShopState>(() => {
    const t = UI[lang];
    const stockOf = (id: number) => products.find(p => p.id === id)?.stock ?? 1;
    return {
      lang,
      setLang: setLangState,
      t,
      cart,
      add: id => {
        setCart(c => {
          const line = c.find(l => l.id === id);
          if (!line) return [...c, { id, qty: 1 }];
          return c.map(l => (l.id === id ? { ...l, qty: Math.min(l.qty + 1, stockOf(id)) } : l));
        });
        setToast(t.added);
      },
      setQty: (id, qty) =>
        setCart(c =>
          qty <= 0 ? c.filter(l => l.id !== id) : c.map(l => (l.id === id ? { ...l, qty: Math.min(qty, stockOf(id)) } : l))
        ),
      cartOpen,
      setCartOpen,
      quickView,
      setQuickView,
      toast,
    };
  }, [lang, cart, cartOpen, quickView, toast]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop must be used inside ShopProvider');
  return ctx;
}
