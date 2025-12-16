
import { Card, ShippingOption, Order, CartItem, BlogPost } from '../types';

const BASE_CARDS: Card[] = [
  {
    id: 'c1',
    name: 'Charizard Holo 1st Ed',
    set: 'Base Set',
    game: 'Pokemon',
    rarity: 'Secret Rare',
    condition: 'NM',
    price: 85000,
    image: 'https://picsum.photos/400/560?random=1',
    description: 'Svatý grál sběratelství TCG. Tento bezchybný Charizard z 1. edice obsahuje ikonickou kresbu od Mitsuhiro Arity.',
    tags: ['Vintage', 'Fire', 'Dragon'],
    stats: [
      { date: '2023-01', price: 78000 },
      { date: '2023-04', price: 82000 },
      { date: '2023-08', price: 80000 },
      { date: '2023-12', price: 85000 },
      { date: '2024-03', price: 88000 },
      { date: '2024-05', price: 85000 },
    ]
  },
  {
    id: 'c2',
    name: 'Black Lotus',
    set: 'Alpha',
    game: 'MTG',
    rarity: 'Mythic',
    condition: 'LP',
    price: 450000,
    image: 'https://picsum.photos/400/560?random=2',
    description: 'Mocný artefakt, který poskytuje 3 many jakékoli jedné barvy. Omezeno ve formátu Vintage.',
    tags: ['Artifact', 'Power 9', 'Vintage'],
    stats: [
      { date: '2023-01', price: 420000 },
      { date: '2023-06', price: 440000 },
      { date: '2023-12', price: 460000 },
      { date: '2024-04', price: 450000 },
    ]
  },
  {
    id: 'c3',
    name: 'Ahri, the Nine-Tailed Fox',
    set: 'Ionia Origins',
    game: 'LoL',
    rarity: 'Legendary',
    condition: 'NM',
    price: 12000,
    image: 'https://picsum.photos/400/560?random=3',
    description: 'Speciální edice RiftBound. Ahri v dynamické póze s holografickým efektem Spirit Orb.',
    tags: ['Mage', 'Ionia', 'Waifu'],
    stats: [
      { date: '2023-01', price: 10000 },
      { date: '2023-06', price: 11500 },
      { date: '2024-01', price: 12000 },
    ]
  },
  {
    id: 'c4',
    name: 'Pikachu Illustrator',
    set: 'Promo',
    game: 'Pokemon',
    rarity: 'Promo',
    condition: 'MP',
    price: 1250000,
    image: 'https://picsum.photos/400/560?random=4',
    description: 'Bylo vydáno pouze 39 kopií. Vrchol sbírání Pokémonů.',
    tags: ['Electric', 'Promo', 'Grail'],
    stats: [
      { date: '2023-01', price: 1100000 },
      { date: '2023-06', price: 1200000 },
      { date: '2024-01', price: 1250000 },
    ]
  },
  {
    id: 'c5',
    name: 'Mox Sapphire',
    set: 'Beta',
    game: 'MTG',
    rarity: 'Rare',
    condition: 'NM',
    price: 95000,
    image: 'https://picsum.photos/400/560?random=5',
    description: 'Přidá jednu modrou manu do vašeho mana poolu. Tapnutí tohoto artefaktu je zdarma.',
    tags: ['Artifact', 'Power 9', 'Mana'],
    stats: [
      { date: '2023-01', price: 90000 },
      { date: '2024-01', price: 95000 },
    ]
  },
  {
    id: 'c6',
    name: 'Umbreon VMAX',
    set: 'Evolving Skies',
    game: 'Pokemon',
    rarity: 'Alt Art',
    condition: 'NM',
    price: 15000,
    image: 'https://picsum.photos/400/560?random=6',
    description: '"Moonbreon" si získal srdce moderních sběratelů svým úchvatným artworkem.',
    tags: ['Dark', 'Eeveelution', 'Modern'],
    stats: [
      { date: '2023-01', price: 12000 },
      { date: '2023-06', price: 14000 },
      { date: '2023-12', price: 16000 },
      { date: '2024-05', price: 15000 },
    ]
  },
  {
    id: 'c7',
    name: 'Thresh, Chain Warden',
    set: 'Shadow Isles',
    game: 'LoL',
    rarity: 'Epic',
    condition: 'NM',
    price: 4500,
    image: 'https://picsum.photos/400/560?random=7',
    description: 'Limitovaná edice RiftBound. Obsahuje texturu "Soul Harvest" na povrchu karty.',
    tags: ['Support', 'Shadow Isles', 'Hook'],
    stats: [
      { date: '2023-11', price: 3800 },
      { date: '2024-02', price: 4500 },
    ]
  }
];

// Generating more cards for pagination demonstration
export const CARDS: Card[] = [
  ...BASE_CARDS,
  ...BASE_CARDS.map(c => ({
    ...c,
    id: c.id + '_psa9',
    name: c.name + ' (PSA 9)',
    price: Math.floor(c.price * 0.85),
    condition: 'NM' as const
  })),
  ...BASE_CARDS.map(c => ({
    ...c,
    id: c.id + '_hp',
    name: c.name + ' (Heavy Play)',
    price: Math.floor(c.price * 0.4),
    condition: 'HP' as const
  })),
  ...BASE_CARDS.map(c => ({
    ...c,
    id: c.id + '_signed',
    name: c.name + ' (Podepsáno)',
    price: Math.floor(c.price * 1.5),
    tags: [...c.tags, 'Signed']
  }))
];

export const SHIPPING_OPTIONS: ShippingOption[] = [
  { id: 'zas', name: 'Zásilkovna', price: 79, eta: '1-2 dny' },
  { id: 'ppl', name: 'PPL Kurýr', price: 129, eta: 'Do druhého dne' },
  { id: 'cp', name: 'Česká pošta (Balík do ruky)', price: 109, eta: '2-3 dny' },
  { id: 'local', name: 'Osobní odběr (Praha)', price: 0, eta: 'Ihned' },
];

export const MOCK_ORDERS: Order[] = [
  {
    id: 'ORD-7782-XJ',
    date: '2024-05-15',
    items: [
      { ...BASE_CARDS[0], quantity: 1 } as CartItem
    ],
    total: 85000,
    status: 'Delivered'
  },
  {
    id: 'ORD-9921-MC',
    date: '2024-06-02',
    items: [
       { ...BASE_CARDS[5], quantity: 1 } as CartItem
    ],
    total: 15000,
    status: 'Processing'
  }
];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 1,
    title: "Investice do TCG v roce 2024: Co nakupovat?",
    excerpt: "Analýza trhu ukazuje rostoucí zájem o vintage karty a alternativní artworky. Podívejte se na naše tipy.",
    date: "12. Května 2024",
    author: "Jan Novák",
    readTime: "5 min čtení",
    image: "https://images.unsplash.com/photo-1620332302302-3c1a4b602867?q=80&w=800&auto=format&fit=crop",
    category: "Investice"
  },
  {
    id: 2,
    title: "Jak správně skladovat drahé karty",
    excerpt: "Vlhkost a UV záření jsou největšími nepřáteli vaší sbírky. Naučte se chránit své investice.",
    date: "5. Dubna 2024",
    author: "Karel Sběratel",
    readTime: "8 min čtení",
    image: "https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?q=80&w=800&auto=format&fit=crop",
    category: "Péče o sbírku"
  },
  {
    id: 3,
    title: "Historie Magic: The Gathering - Alpha Set",
    excerpt: "Ponořte se do historie prvního setu, který odstartoval fenomén sběratelských karetních her.",
    date: "20. Března 2024",
    author: "Mana Addict",
    readTime: "12 min čtení",
    image: "https://images.unsplash.com/photo-1593642532400-2682810df593?q=80&w=800&auto=format&fit=crop",
    category: "Historie"
  }
];
