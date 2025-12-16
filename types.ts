
export interface PricePoint {
  date: string;
  price: number;
}

export interface Card {
  id: string;
  name: string;
  set: string;
  game: 'Pokemon' | 'MTG' | 'LoL'; // Added game type
  rarity: string;
  condition: 'NM' | 'LP' | 'MP' | 'HP';
  price: number;
  image: string;
  description: string;
  stats: PricePoint[];
  tags: string[];
}

export interface CartItem extends Card {
  quantity: number;
}

export interface Order {
  id: string;
  date: string;
  items: CartItem[];
  total: number;
  status: 'Processing' | 'Shipped' | 'Delivered';
}

export interface Listing {
  id: string;
  cardName: string;
  price: number;
  condition: string;
  status: 'Active' | 'Pending' | 'Sold';
  date: string;
  imagePreview?: string;
}

export interface ShippingOption {
  id: string;
  name: string;
  price: number;
  eta: string;
}

export interface BlogPost {
  id: number;
  title: string;
  excerpt: string;
  date: string;
  author: string;
  readTime: string;
  image: string;
  category: string;
}

export enum ViewState {
  HOME = 'HOME',
  MARKETPLACE = 'MARKETPLACE',
  CHECKOUT = 'CHECKOUT',
  PROFILE = 'PROFILE',
  SELL = 'SELL',
  COMMUNITY = 'COMMUNITY'
}

export enum InfoPage {
  NONE = 'NONE',
  ABOUT = 'ABOUT',
  BLOG = 'BLOG',
  CONTACT = 'CONTACT'
}

export interface UserProfile {
  name: string;
  email: string;
  avatar: string;
  wishlist: string[]; // Card IDs
  level: number;
  xp: number;
  nextLevelXp: number;
  balance: number;
  phone?: string;
  address?: string;
  city?: string;
  zip?: string;
}
