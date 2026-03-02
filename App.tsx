import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { ShoppingBag, User, Heart, Search, Menu, X, Globe, Truck, CreditCard, ChevronRight, ChevronLeft, Package, Clock, CheckCircle, MapPin, Filter, Star, ShieldCheck, TrendingUp, ArrowRight, Camera, Upload, DollarSign, MessageSquare, Calendar, Trophy, Users, Tag, Mail, Info, FileText, Plus, Zap, Hexagon, Swords, Trash2, RotateCcw, SlidersHorizontal, Settings, Wallet, Bell, Lock, Edit2, LogOut, Download, AlertCircle, Send, BookOpen } from 'lucide-react';
import { CARDS, SHIPPING_OPTIONS, MOCK_ORDERS, BLOG_POSTS } from './services/mockData';
import { Card, CartItem, UserProfile, ViewState, ShippingOption, Order, Listing, InfoPage } from './types';
import CardModal from './components/CardModal';
import Scanner from './components/Scanner';

// Internal component for the flying particle effect
const CartParticle: React.FC<{ 
  start: DOMRect; 
  end: DOMRect; 
  img: string; 
  onComplete: () => void 
}> = ({ start, end, img, onComplete }) => {
  const [style, setStyle] = useState<React.CSSProperties>({
    left: start.left,
    top: start.top,
    width: start.width,
    height: start.height,
  });
  const [isFlying, setIsFlying] = useState(false);

  useEffect(() => {
    // Force a reflow/paint before starting animation
    const timeout1 = setTimeout(() => {
      setIsFlying(true);
      setStyle({
        left: end.left + end.width / 2 - 10, // Center on target
        top: end.top + end.height / 2 - 10,
        width: 20, // Shrink size
        height: 28,
      });
    }, 50);

    const timeout2 = setTimeout(onComplete, 850); // Match CSS transition duration

    return () => {
      clearTimeout(timeout1);
      clearTimeout(timeout2);
    };
  }, [end, onComplete]);

  return (
    <div 
      className={`cart-flyer ${isFlying ? 'flying' : ''}`}
      style={{ ...style, backgroundImage: `url(${img})` }}
    />
  );
};

const App: React.FC = () => {
  // --- STATE MANAGEMENT ---

  // Navigation & Views
  const [view, setView] = useState<ViewState>(ViewState.HOME);
  const [infoPage, setInfoPage] = useState<InfoPage>(InfoPage.NONE);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  
  // Animation Refs & State
  const cartIconRef = useRef<HTMLDivElement>(null);
  const [particles, setParticles] = useState<Array<{ id: number, start: DOMRect, end: DOMRect, img: string }>>([]);
  const [cartBump, setCartBump] = useState(false);

  // User State (Moved up to be accessible for other states)
  const [user, setUser] = useState<UserProfile>({
    name: 'Jan Novák',
    email: 'jan@example.cz',
    avatar: 'https://i.pravatar.cc/150?u=a042581f4e29026704d',
    wishlist: [],
    level: 5,
    xp: 2450,
    nextLevelXp: 3000,
    balance: 12500,
    phone: '+420 777 888 999',
    address: 'Václavské náměstí 1',
    city: 'Praha 1',
    zip: '110 00'
  });
  
  // Data Persistence (LocalStorage)
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('btv_cart');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [wishlist, setWishlist] = useState<string[]>(() => {
    const saved = localStorage.getItem('btv_wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  // Effects for Persistence
  useEffect(() => { localStorage.setItem('btv_cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem('btv_wishlist', JSON.stringify(wishlist)); }, [wishlist]);

  // Other Data State
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);
  const [myListings, setMyListings] = useState<Listing[]>([]);
  
  // Interactions
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCondition, setFilterCondition] = useState<string | null>(null);
  const [selectedGame, setSelectedGame] = useState<string>('All'); 
  const [profileTab, setProfileTab] = useState<'orders' | 'wishlist' | 'listings' | 'settings' | 'wallet'>('orders');
  
  // Forms
  const [sellForm, setSellForm] = useState({ cardName: '', price: '', condition: 'NM', description: '' });
  
  // Shipping & Checkout State (Linked to User)
  const [shippingDetails, setShippingDetails] = useState({ 
    name: user.name, 
    email: user.email, 
    address: user.address || '', 
    city: user.city || '', 
    zip: user.zip || '' 
  });
  const [selectedShipping, setSelectedShipping] = useState<string>('zas');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'wallet'>('card');
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [earnedXpState, setEarnedXpState] = useState(0);
  
  // Community
  const [forumTopics, setForumTopics] = useState([
    { id: 1, title: "Předpověď ceny Charizarda na Q4 2024", author: "PokeInvestor_CZ", replies: 42, views: 1205, tag: "Investice" },
    { id: 2, title: "Pozor na falešné karty z Vinted!", author: "CardGuardian", replies: 156, views: 5400, tag: "Varování" },
    { id: 3, title: "Hledám chybějící karty do sady 151", author: "KarelSberatel", replies: 8, views: 120, tag: "Výměna" },
    { id: 4, title: "Nový Magic: The Gathering set - diskuze", author: "ManaAddict", replies: 89, views: 2100, tag: "MTG" },
  ]);
  const [showNewTopicModal, setShowNewTopicModal] = useState(false);
  const [newTopicTitle, setNewTopicTitle] = useState('');

  // UI State
  const [toasts, setToasts] = useState<{ id: number; message: string }[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const upcomingEvents = [
    { id: 1, name: "Pražská TCG Burza", date: "15. Června", location: "PVA Letňany" },
    { id: 2, name: "Pokémon League Cup", date: "22. Června", location: "Najáda Praha" },
    { id: 3, name: "Online Aukce: Vintage Grail", date: "30. Června", location: "Bohemia Vault Live" },
  ];

  // --- LOGIC & MEMOIZATION ---

  const addToast = useCallback((message: string) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);

  const addToCart = useCallback((card: Card, originRect?: DOMRect) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === card.id);
      if (existing) {
        return prev.map(item => item.id === card.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...card, quantity: 1 }];
    });

    // Animation Logic
    if (originRect && cartIconRef.current) {
      const endRect = cartIconRef.current.getBoundingClientRect();
      const id = Date.now();
      setParticles(prev => [...prev, { id, start: originRect, end: endRect, img: card.image }]);
      
      // Trigger bump effect on cart slightly before particle lands
      setTimeout(() => {
        setCartBump(true);
        setTimeout(() => setCartBump(false), 300);
      }, 600);
    }

    addToast(`${card.name} přidáno do košíku`);
  }, [addToast]);

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const toggleWishlist = (cardId: string) => {
    setWishlist(prev => 
      prev.includes(cardId) ? prev.filter(id => id !== cardId) : [...prev, cardId]
    );
  };

  // Performance Optimization: Memoize filtered cards to prevent recalc on every render
  const filteredCards = useMemo(() => {
    return CARDS.filter(card => {
      const matchesSearch = card.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            card.set.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCondition = filterCondition ? card.condition === filterCondition : true;
      const matchesGame = selectedGame === 'All' ? true : card.game === selectedGame;
      
      return matchesSearch && matchesCondition && matchesGame;
    });
  }, [searchQuery, filterCondition, selectedGame]);

  const totalPages = Math.ceil(filteredCards.length / itemsPerPage);
  const paginatedCards = useMemo(() => {
    return filteredCards.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  }, [filteredCards, currentPage]);

  const cartTotal = useMemo(() => cart.reduce((sum, item) => sum + (item.price * item.quantity), 0), [cart]);
  const wishlistItems = useMemo(() => CARDS.filter(card => wishlist.includes(card.id)), [wishlist]);

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterCondition, selectedGame]);

  // Update shipping details when user changes (e.g. login/edit profile)
  useEffect(() => {
    setShippingDetails(prev => ({
      ...prev,
      name: user.name,
      email: user.email,
      address: user.address || '',
      city: user.city || '',
      zip: user.zip || ''
    }));
  }, [user]);

  // Scroll Handler
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Intersection Observer for Animations
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('opacity-100', 'translate-y-0');
          entry.target.classList.remove('opacity-0', 'translate-y-10');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.scroll-reveal').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [view, infoPage]); // Observe when view or infoPage changes

  // Scroll to top on view change
  useEffect(() => {
     window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage, view, infoPage]);


  // --- ACTIONS ---

  const handleSellSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newListing: Listing = {
      id: `LST-${Math.floor(Math.random() * 10000)}`,
      cardName: sellForm.cardName,
      price: parseInt(sellForm.price) || 0,
      condition: sellForm.condition,
      status: 'Pending',
      date: new Date().toLocaleDateString('cs-CZ'),
      imagePreview: 'https://images.unsplash.com/photo-1620332302302-3c1a4b602867?q=80&w=200&auto=format&fit=crop'
    };
    setMyListings([newListing, ...myListings]);
    addToast("Karta byla úspěšně odeslána k ověření!");
    setSellForm({ cardName: '', price: '', condition: 'NM', description: '' });
    setTimeout(() => {
      setView(ViewState.PROFILE);
      setProfileTab('listings');
    }, 1500);
  };

  const handleCreateTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicTitle.trim()) return;
    const newTopic = {
      id: Date.now(),
      title: newTopicTitle,
      author: user.name.split(' ')[0],
      replies: 0,
      views: 1,
      tag: "Diskuze"
    };
    setForumTopics([newTopic, ...forumTopics]);
    setNewTopicTitle('');
    setShowNewTopicModal(false);
    addToast("Téma bylo úspěšně vytvořeno");
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    
    const shippingCost = SHIPPING_OPTIONS.find(s => s.id === selectedShipping)?.price || 0;
    const totalCost = cartTotal + shippingCost;

    // Wallet check
    if (paymentMethod === 'wallet' && user.balance < totalCost) {
      addToast("Nedostatek prostředků v peněžence!");
      return;
    }

    // Gamification Logic: Calculate XP (e.g., 1 XP per 10 CZK)
    const earnedXp = Math.floor(totalCost / 10);
    setEarnedXpState(earnedXp);

    setOrderSuccess(true);
    
    // Update User State (Deduct balance if wallet, Add XP)
    setUser(prev => {
      let newBalance = prev.balance;
      if (paymentMethod === 'wallet') {
        newBalance -= totalCost;
      }
      
      const newXp = prev.xp + earnedXp;
      // Simple level up logic (every 3000 XP)
      const newLevel = Math.floor(newXp / 3000) + 1;
      const nextLevelXp = newLevel * 3000;

      if (newLevel > prev.level) {
        setTimeout(() => addToast(`Gratulujeme! Dosáhl jste úrovně ${newLevel}! 🏆`), 1000);
      }

      return {
        ...prev,
        balance: newBalance,
        xp: newXp,
        level: newLevel,
        nextLevelXp: nextLevelXp
      };
    });

    const newOrder: Order = {
      id: `ORD-${Math.floor(Math.random() * 90000) + 10000}-CZ`,
      date: new Date().toISOString().split('T')[0],
      items: [...cart],
      total: totalCost,
      status: 'Processing'
    };
    setOrders([newOrder, ...orders]);
    
    // Clear cart via state
    setCart([]); 
    setTimeout(() => {
      setOrderSuccess(false);
      setEarnedXpState(0);
      setView(ViewState.PROFILE);
      setProfileTab('orders');
    }, 3500); // Increased delay to show success message longer
  };

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'Processing': return 'text-yellow-500';
      case 'Shipped': return 'text-blue-500';
      case 'Delivered': return 'text-green-500';
      default: return 'text-gray-500';
    }
  };

  // --- SUB-RENDER FUNCTIONS ---

  const renderHome = () => (
    <>
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1613771404784-3a5686aa2be3?q=80&w=2400&auto=format&fit=crop')] bg-cover bg-center opacity-35"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-deep-purple/70 to-deep-purple"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(212,175,55,0.35),transparent_35%),radial-gradient(circle_at_80%_40%,rgba(0,243,255,0.18),transparent_40%)]"></div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gold/30 bg-black/30 backdrop-blur-md text-gold text-xs font-bold uppercase tracking-[0.2em] animate-slide-in-up">
              <Star size={12} className="fill-gold" />
              Moderní TCG platforma pro Česko
            </div>

            <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-serif text-white font-bold mb-6 leading-[0.95] animate-slide-in-up" style={{ animationDelay: '0.1s' }}>
              Každý scroll
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-gold via-yellow-100 to-gold-dark text-glow">
                odhalí další legendu
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-gray-200 mb-10 max-w-2xl leading-relaxed animate-slide-in-up" style={{ animationDelay: '0.2s' }}>
              BanyJany je prémiový prostor pro nákup, prodej a růst vaší sbírky.
              Od ověřené autenticity přes živá tržní data až po komunitu sběratelů — vše na jednom místě.
            </p>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 animate-slide-in-up" style={{ animationDelay: '0.3s' }}>
              <button
                onClick={() => setView(ViewState.MARKETPLACE)}
                className="group px-8 py-4 bg-gold text-black font-bold rounded-lg hover:scale-[1.02] transition-all shadow-[0_0_24px_rgba(212,175,55,0.35)]"
              >
                <span className="flex items-center gap-2">
                  Prozkoumat marketplace <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                </span>
              </button>
              <button
                onClick={() => document.getElementById('story-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-4 border border-white/25 bg-black/20 backdrop-blur text-white font-bold rounded-lg hover:bg-white/10 transition-colors"
              >
                Spustit story scroll
              </button>
            </div>
          </div>

          <div className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 animate-slide-in-up" style={{ animationDelay: '0.45s' }}>
            {[
              { label: 'Aktivních sběratelů', val: '18 000+' },
              { label: 'Karet v nabídce', val: '52 000+' },
              { label: 'Úspěšnost doručení', val: '99.4%' },
              { label: 'Prům. doba expedice', val: '12 h' },
            ].map((stat, i) => (
              <div key={i} className="p-4 lg:p-5 rounded-xl glass-panel border border-white/10">
                <p className="text-2xl lg:text-3xl font-serif text-white font-bold">{stat.val}</p>
                <p className="text-xs uppercase tracking-widest text-gray-400 mt-2">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="story-section" className="py-24 md:py-32 bg-gradient-to-b from-deep-purple to-black relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 scroll-reveal opacity-0 translate-y-10 transition-all duration-1000">
            <p className="text-gold uppercase tracking-[0.25em] text-xs mb-3">Scroll storytelling</p>
            <h2 className="text-4xl md:text-6xl font-serif text-white font-bold">Jak funguje váš sběratelský upgrade</h2>
          </div>

          <div className="space-y-6 md:space-y-8">
            {[
              { icon: Search, title: '1. Objevte skryté příležitosti', text: 'Inteligentní filtrování a doporučení podle rarity, setu i investičního potenciálu.' },
              { icon: ShieldCheck, title: '2. Ověřte a nakupte bez stresu', text: 'Každá cenná karta prochází kontrolou. Transparentně vidíte stav, historii i hodnocení prodejce.' },
              { icon: Truck, title: '3. Sledujte cestu k vám domů', text: 'Pojištěné doručení, živý tracking a bezpečné balení navržené pro sběratelské kusy.' },
              { icon: Trophy, title: '4. Budujte reputaci a zisk', text: 'Prodávejte vlastní karty, sbírejte XP, zvyšujte úroveň účtu a růst hodnoty portfolia.' },
            ].map((step, idx) => (
              <div key={idx} className="scroll-reveal opacity-0 translate-y-10 transition-all duration-1000">
                <div className="grid md:grid-cols-[110px_1fr] gap-5 items-start p-6 md:p-8 rounded-2xl bg-white/[0.04] border border-white/10 hover:border-gold/40 transition-colors">
                  <div className="w-16 h-16 rounded-2xl bg-black border border-gold/40 flex items-center justify-center text-gold">
                    <step.icon size={30} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-2">{step.title}</h3>
                    <p className="text-gray-300 leading-relaxed max-w-3xl">{step.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 md:py-28 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-stretch">
            <div className="scroll-reveal opacity-0 translate-y-10 transition-all duration-1000 rounded-3xl p-8 md:p-10 bg-gradient-to-br from-gold/20 via-gold/5 to-transparent border border-gold/25">
              <h3 className="text-3xl md:text-4xl font-serif text-white font-bold mb-4">Design, který vede k akci</h3>
              <p className="text-gray-300 mb-8">
                Plně responzivní rozhraní optimalizované pro mobil i desktop. Rychlé rozhodování, výrazná CTA a profesionální vizuální jazyk.
              </p>
              <div className="space-y-4">
                {[
                  'Lightning-fast UX s jasnou informační hierarchií',
                  'Silná důvěryhodnost díky autentizaci a hodnocením',
                  'Komunitní prvky, které drží uživatele v produktu',
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle size={18} className="text-gold mt-1 flex-shrink-0" />
                    <p className="text-gray-200 text-sm">{item}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="scroll-reveal opacity-0 translate-y-10 transition-all duration-1000 delay-100 rounded-3xl p-8 md:p-10 bg-white/[0.03] border border-white/10">
              <p className="text-gold uppercase tracking-[0.2em] text-xs mb-3">For serious collectors</p>
              <h3 className="text-3xl md:text-4xl font-serif text-white font-bold mb-5">Připraveno na další level vašeho brandu</h3>
              <p className="text-gray-300 mb-7">
                Tento redesign staví na emoci sběratelství a současně podporuje konverze. Vizuálně výrazné, ale přehledné.
              </p>
              <button
                onClick={() => setView(ViewState.COMMUNITY)}
                className="w-full sm:w-auto px-7 py-3 bg-white text-black font-bold rounded-lg hover:bg-gold transition-colors"
              >
                Vstoupit do komunity
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );

  const renderMarketplace = () => (
    <div className="min-h-screen bg-deep-purple py-8">
      {/* Sticky Filters Header */}
      <div className="sticky top-[64px] z-30 bg-deep-purple/95 backdrop-blur-xl border-b border-white/10 shadow-2xl transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
           {/* Game Selector Pills */}
           <div className="flex justify-start sm:justify-center mb-6 overflow-x-auto pb-1 scrollbar-hide">
              <div className="flex gap-2 p-1 bg-black/40 rounded-full border border-white/10">
                {[
                  { id: 'All', label: 'Všechny', icon: Globe },
                  { id: 'MTG', label: 'Magic', icon: Hexagon },
                  { id: 'Pokemon', label: 'Pokémon', icon: Zap },
                  { id: 'LoL', label: 'RiftBound', icon: Swords }
                ].map(game => (
                  <button
                    key={game.id}
                    onClick={() => setSelectedGame(game.id)}
                    className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-bold transition-all duration-300 whitespace-nowrap ${selectedGame === game.id ? 'bg-gold text-black shadow-[0_0_15px_rgba(212,175,55,0.4)]' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                  >
                      <game.icon size={14} />
                      {game.label}
                  </button>
                ))}
              </div>
          </div>

          <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
             {/* Left: Filters */}
             <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-1 scrollbar-hide">
                <div className="flex items-center gap-2 px-3 py-2 bg-white/5 rounded-lg border border-white/10 text-gray-400 text-sm">
                   <SlidersHorizontal size={16} />
                   <span className="hidden sm:inline font-bold">Stav:</span>
                </div>
                <div className="flex bg-black/40 rounded-lg p-1 border border-white/10">
                    <button 
                      onClick={() => setFilterCondition(null)}
                      className={`px-4 py-1.5 rounded-md text-xs font-bold uppercase transition-all whitespace-nowrap ${!filterCondition ? 'bg-white/10 text-white border border-white/20' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                      Vše
                    </button>
                    {['NM', 'LP', 'MP', 'HP'].map(cond => (
                      <button
                        key={cond}
                        onClick={() => setFilterCondition(cond)}
                        className={`px-4 py-1.5 rounded-md text-xs font-bold uppercase transition-all whitespace-nowrap ${filterCondition === cond ? 'bg-white/10 text-gold border border-gold/30 shadow-[0_0_10px_rgba(212,175,55,0.1)]' : 'text-gray-500 hover:text-gray-300'}`}
                      >
                        {cond}
                      </button>
                    ))}
                </div>
             </div>

             {/* Right: Search */}
             <div className="relative w-full md:w-72 group">
                <input 
                  type="text" 
                  placeholder="Hledat kartu, edici..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-lg py-2.5 pl-10 pr-10 text-white focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all placeholder-gray-600 text-sm"
                />
                <Search className="absolute left-3.5 top-2.5 text-gray-500 group-focus-within:text-gold transition-colors" size={16} />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-2.5 text-gray-500 hover:text-white transition-colors"
                  >
                    <X size={16} />
                  </button>
                )}
             </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <Scanner />

        {/* Results Info */}
        <div className="flex justify-between items-center mb-6 px-1">
          <h2 className="text-white font-serif font-bold text-xl">
             {selectedGame === 'All' ? 'Všechny Karty' : selectedGame === 'MTG' ? 'Magic: The Gathering' : selectedGame === 'Pokemon' ? 'Pokémon TCG' : 'RiftBound'}
          </h2>
          <span className="text-gray-500 text-sm font-mono">
            Zobrazeno {Math.min((currentPage - 1) * itemsPerPage + 1, filteredCards.length)}-{Math.min(currentPage * itemsPerPage, filteredCards.length)} z {filteredCards.length}
          </span>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-6">
          {paginatedCards.length > 0 ? (
            paginatedCards.map(card => {
              const avgPrice = card.stats.length > 0 ? card.stats[card.stats.length - 1].price : null;
              return (
              <div 
                key={card.id} 
                className="group relative bg-deep-purple-light rounded-xl overflow-hidden border border-white/5 cursor-pointer transition-all duration-300 md:hover:-translate-y-1 hover:border-gold/30 hover:shadow-[0_10px_30px_-10px_rgba(0,0,0,0.5)]"
                onClick={() => setSelectedCard(card)}
              >
                <div className="aspect-[3/4] overflow-hidden relative bg-black">
                  <img src={card.image} alt={card.name} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-deep-purple-light via-transparent to-transparent opacity-80 md:opacity-60"></div>
                  
                  {/* Quick Add Button */}
                  <button 
                    onClick={(e) => { 
                      e.stopPropagation(); 
                      addToCart(card, e.currentTarget.getBoundingClientRect()); 
                    }}
                    className="absolute top-2 right-2 md:top-3 md:right-3 w-8 h-8 md:w-10 md:h-10 flex items-center justify-center bg-black/60 backdrop-blur-sm rounded-full text-white border border-white/10 opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300 hover:bg-gold hover:text-black hover:border-gold z-20 shadow-lg"
                    title="Přidat do košíku"
                  >
                    <ShoppingBag size={16} className="md:w-[18px] md:h-[18px]" />
                  </button>

                  <div className="absolute bottom-0 left-0 right-0 p-3 md:p-4">
                      <div className="flex justify-between items-end mb-1">
                        <span className="text-[10px] font-bold text-neon-blue bg-neon-blue/10 px-1.5 py-0.5 rounded border border-neon-blue/20 backdrop-blur-md">
                          {card.condition}
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono uppercase tracking-wider">{card.game}</span>
                      </div>
                      <h3 className="text-white font-serif font-bold text-sm md:text-base leading-tight group-hover:text-gold transition-colors truncate">{card.name}</h3>
                      <p className="text-[10px] md:text-xs text-gray-500 mt-0.5 truncate">{card.set}</p>
                  </div>
                </div>
                
                <div className="px-3 py-2 md:px-4 md:py-3 border-t border-white/5 bg-white/[0.02] group-hover:bg-white/[0.04] transition-colors">
                  <div className="flex justify-between items-center">
                      <div className="flex flex-col">
                        <span className="text-sm md:text-lg font-bold text-white font-mono">{card.price.toLocaleString('cs-CZ')} Kč</span>
                      </div>
                      {avgPrice && (
                         <div className="text-right">
                            <div className="text-[9px] md:text-[10px] text-gray-500 uppercase tracking-wide">Trh</div>
                            <div className="text-[10px] md:text-xs text-gold/80 font-mono">{avgPrice.toLocaleString('cs-CZ')}</div>
                         </div>
                      )}
                  </div>
                </div>
              </div>
            )})
          ) : (
            <div className="col-span-full py-24 text-center border border-dashed border-white/10 rounded-2xl bg-white/5">
              <div className="inline-block p-6 rounded-full bg-black/40 mb-4 border border-white/10">
                <Search size={32} className="text-gray-500" />
              </div>
              <h3 className="text-xl text-white font-bold mb-2">Nenalezeny žádné karty</h3>
              <p className="text-gray-500 mb-6 max-w-md mx-auto">Pro vámi zvolená kritéria nemáme momentálně žádné položky. Zkuste změnit filtry.</p>
              <button 
                onClick={() => { setSearchQuery(''); setFilterCondition(null); setSelectedGame('All'); }}
                className="text-gold hover:text-white flex items-center gap-2 mx-auto font-bold text-sm bg-gold/10 px-4 py-2 rounded-full border border-gold/20 hover:bg-gold/20 transition-all"
              >
                <RotateCcw size={14} /> Vymazat filtry
              </button>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center mt-16 gap-4">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="w-10 h-10 flex items-center justify-center rounded-full border border-white/10 bg-white/5 text-white hover:bg-white/10 hover:border-gold/30 hover:text-gold disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft size={18} />
            </button>
            
            <div className="flex items-center gap-2 px-4 py-2 bg-black/40 rounded-full border border-white/10">
                <span className="text-gold font-bold">{currentPage}</span>
                <span className="text-gray-600 text-xs uppercase">/</span>
                <span className="text-gray-400 font-bold">{totalPages}</span>
            </div>

            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="w-10 h-10 flex items-center justify-center rounded-full border border-white/10 bg-white/5 text-white hover:bg-white/10 hover:border-gold/30 hover:text-gold disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const renderCheckout = () => {
    const shippingCost = SHIPPING_OPTIONS.find(s => s.id === selectedShipping)?.price || 0;
    const totalCost = cartTotal + shippingCost;
    const canAfford = user.balance >= totalCost;

    return (
    <div className="min-h-screen bg-deep-purple px-4 py-12">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-serif text-white mb-8 flex items-center gap-3">
          <Globe className="text-gold" /> Pokladna
        </h1>

        {orderSuccess ? (
          <div className="bg-green-900/10 border border-green-500/30 rounded-2xl p-16 text-center animate-fade-in max-w-2xl mx-auto relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20"></div>
            <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-8 shadow-[0_0_30px_rgba(34,197,94,0.3)] relative z-10">
              <CheckCircle size={48} className="text-green-400" />
            </div>
            <h2 className="text-4xl text-white font-serif font-bold mb-4 relative z-10">Objednávka Potvrzena</h2>
            <p className="text-gray-300 text-lg mb-8 relative z-10">Děkujeme za vaši důvěru. Potvrzení bylo odesláno na <span className="text-white font-bold">{shippingDetails.email}</span>.</p>
            {earnedXpState > 0 && (
              <div className="inline-flex items-center gap-2 bg-gold/10 border border-gold/30 px-6 py-3 rounded-full text-gold font-bold mb-8 animate-bounce relative z-10">
                <Plus size={16} /> {earnedXpState} XP Získáno
              </div>
            )}
            <div>
              <button onClick={() => setView(ViewState.MARKETPLACE)} className="text-white hover:text-gold underline underline-offset-4 relative z-10">
                Zpět do obchodu
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-12">
            {/* Cart Items */}
            <div className="w-full lg:w-2/3 space-y-8">
                <div className="glass-panel rounded-2xl p-8">
                  <h2 className="text-2xl text-white font-serif font-bold mb-8 border-b border-white/5 pb-4">Vaše položky</h2>
                  {cart.length === 0 ? (
                    <div className="text-center py-16">
                      <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-white/5 mb-6">
                        <ShoppingBag className="text-gray-600" size={40} />
                      </div>
                      <h3 className="text-white font-bold text-xl mb-2">Váš košík je prázdný</h3>
                      <p className="text-gray-400 mb-8 max-w-sm mx-auto">
                        Vypadá to, že jste do své sbírky zatím nepřidali žádné vzácné karty.
                      </p>
                      <button 
                        onClick={() => setView(ViewState.MARKETPLACE)}
                        className="px-8 py-3 bg-gold text-black font-bold rounded hover:bg-yellow-500 transition-colors inline-flex items-center gap-2 shadow-lg shadow-gold/20"
                      >
                        Procházet tržiště
                      </button>
                    </div>
                  ) : (
                    <ul className="space-y-6">
                      {cart.map(item => (
                        <li key={item.id} className="flex items-center gap-6 bg-black/20 p-4 rounded-xl border border-white/5 hover:border-white/10 transition-colors">
                          <img src={item.image} alt={item.name} className="w-20 h-28 object-cover rounded-lg border border-white/10 shadow-lg" />
                          <div className="flex-grow">
                            <h3 className="text-white font-bold text-lg font-serif">{item.name}</h3>
                            <p className="text-gray-400 text-sm mb-2">{item.set} • {item.condition}</p>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-500 uppercase tracking-widest">Množství: {item.quantity}</span>
                            </div>
                          </div>
                          <div className="text-right flex flex-col justify-between h-full min-h-[80px]">
                            <p className="text-gold font-bold text-xl">{item.price.toLocaleString('cs-CZ')} Kč</p>
                            <button onClick={() => removeFromCart(item.id)} className="text-xs text-red-400 hover:text-red-300 flex items-center justify-end gap-1 group">
                              <Trash2 size={14} className="group-hover:scale-110 transition-transform" /> Odebrat
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="glass-panel rounded-2xl p-8">
                  <h2 className="text-2xl text-white font-serif font-bold mb-8 border-b border-white/5 pb-4">Způsob dopravy</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {SHIPPING_OPTIONS.map(option => (
                      <div 
                        key={option.id}
                        onClick={() => setSelectedShipping(option.id)}
                        className={`relative cursor-pointer p-6 rounded-xl border transition-all duration-300 ${selectedShipping === option.id ? 'bg-gold/10 border-gold shadow-[0_0_15px_rgba(212,175,55,0.1)]' : 'bg-black/20 border-white/10 hover:border-white/30 hover:bg-white/5'}`}
                      >
                        {selectedShipping === option.id && (
                          <div className="absolute top-3 right-3 text-gold">
                            <CheckCircle size={18} />
                          </div>
                        )}
                        <div className="flex flex-col h-full">
                          <span className={`font-bold text-lg mb-1 font-serif ${selectedShipping === option.id ? 'text-gold' : 'text-white'}`}>{option.name}</span>
                          <span className="text-sm text-gray-400 mb-4">{option.eta}</span>
                          <div className="mt-auto pt-4 border-t border-white/5 w-full flex justify-between items-center">
                              <span className="text-xs text-gray-500 uppercase tracking-wider">Cena</span>
                              <span className="font-mono text-white font-bold">{option.price === 0 ? 'ZDARMA' : `${option.price} Kč`}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
            </div>

            {/* Summary & Form */}
            <div className="w-full lg:w-1/3">
              <div className="glass-panel rounded-2xl p-8 sticky top-24">
                
                {/* User Info Card */}
                <div className="flex items-center gap-4 mb-8 bg-white/5 p-4 rounded-xl border border-white/10">
                   <img src={user.avatar} className="w-12 h-12 rounded-full border border-gold" alt="Avatar" />
                   <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wider">Objednáváte jako</p>
                      <p className="text-white font-bold">{user.name}</p>
                   </div>
                </div>

                <h2 className="text-2xl text-white font-serif font-bold mb-6 border-b border-white/5 pb-4">Doručovací údaje</h2>
                <p className="text-xs text-gold mb-6 flex items-center gap-2">
                  <CheckCircle size={12} />
                  Předvyplněno z vašeho profilu
                </p>
                
                <form onSubmit={handleCheckout} className="space-y-6">
                  {/* Form Inputs */}
                  {['name', 'email', 'address'].map((field) => (
                    <div className="group relative" key={field}>
                      <input 
                        required
                        type={field === 'email' ? 'email' : 'text'}
                        className="peer w-full bg-black/30 border-b-2 border-white/10 py-3 px-1 text-white focus:border-gold outline-none transition-colors placeholder-transparent"
                        placeholder={field}
                        id={field}
                        value={(shippingDetails as any)[field]}
                        onChange={e => setShippingDetails({...shippingDetails, [field]: e.target.value})}
                      />
                      <label htmlFor={field} className="absolute left-1 -top-3.5 text-xs text-gray-400 transition-all peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-500 peer-placeholder-shown:top-3 peer-focus:-top-3.5 peer-focus:text-xs peer-focus:text-gold capitalize">
                        {field === 'name' ? 'Jméno a příjmení' : field === 'address' ? 'Ulice a číslo' : 'E-mail'}
                      </label>
                    </div>
                  ))}

                  <div className="grid grid-cols-2 gap-4">
                      {['city', 'zip'].map((field) => (
                        <div className="group relative" key={field}>
                          <input 
                            required
                            type="text" 
                            className="peer w-full bg-black/30 border-b-2 border-white/10 py-3 px-1 text-white focus:border-gold outline-none transition-colors placeholder-transparent"
                            placeholder={field}
                            id={field}
                            value={(shippingDetails as any)[field]}
                            onChange={e => setShippingDetails({...shippingDetails, [field]: e.target.value})}
                          />
                          <label htmlFor={field} className="absolute left-1 -top-3.5 text-xs text-gray-400 transition-all peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-500 peer-placeholder-shown:top-3 peer-focus:-top-3.5 peer-focus:text-xs peer-focus:text-gold capitalize">
                            {field === 'city' ? 'Město' : 'PSČ'}
                          </label>
                        </div>
                      ))}
                  </div>

                  {/* Payment Method Selection */}
                  <div className="mt-8 pt-4 border-t border-white/5">
                     <label className="text-sm text-gray-400 uppercase tracking-wide block mb-3">Způsob platby</label>
                     <div className="flex flex-col gap-2">
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('card')}
                          className={`flex items-center justify-between p-4 rounded-xl border transition-all ${paymentMethod === 'card' ? 'bg-white/10 border-white text-white' : 'bg-black/20 border-white/5 text-gray-400 hover:bg-white/5'}`}
                        >
                           <div className="flex items-center gap-3">
                              <CreditCard size={20} />
                              <span className="font-bold">Platební karta</span>
                           </div>
                        </button>
                        
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('wallet')}
                          className={`flex items-center justify-between p-4 rounded-xl border transition-all ${paymentMethod === 'wallet' ? 'bg-gold/10 border-gold text-white' : 'bg-black/20 border-white/5 text-gray-400 hover:bg-white/5'}`}
                        >
                           <div className="flex items-center gap-3">
                              <Wallet size={20} className={paymentMethod === 'wallet' ? 'text-gold' : ''} />
                              <div className="text-left">
                                 <span className={`font-bold block ${paymentMethod === 'wallet' ? 'text-gold' : ''}`}>Bohemia Vault Balance</span>
                                 <span className="text-xs">Zůstatek: {user.balance.toLocaleString()} CZK</span>
                              </div>
                           </div>
                           {paymentMethod === 'wallet' && !canAfford && (
                             <div title="Nedostatek prostředků">
                               <AlertCircle size={20} className="text-red-500" />
                             </div>
                           )}
                        </button>
                     </div>
                  </div>

                  <div className="bg-black/20 p-4 rounded-xl space-y-3 mt-4 border border-white/5">
                      <div className="flex justify-between text-gray-400 text-sm">
                        <span>Položky ({cart.reduce((a,c) => a + c.quantity, 0)})</span>
                        <span>{cartTotal.toLocaleString('cs-CZ')} Kč</span>
                      </div>
                      <div className="flex justify-between text-gray-400 text-sm">
                        <span>Doprava</span>
                        <span>
                          {SHIPPING_OPTIONS.find(s => s.id === selectedShipping)?.price} Kč
                        </span>
                      </div>
                      <div className="h-px bg-white/10 my-2"></div>
                      <div className="flex justify-between text-xl text-gold font-serif font-bold">
                        <span>Celkem</span>
                        <span>
                          {totalCost.toLocaleString('cs-CZ')} Kč
                        </span>
                      </div>
                  </div>

                  <button 
                    type="submit"
                    disabled={cart.length === 0 || (paymentMethod === 'wallet' && !canAfford)}
                    className="w-full bg-gold hover:bg-yellow-500 text-black font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 mt-2 shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:shadow-[0_0_30px_rgba(212,175,55,0.5)] transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
                  >
                    {paymentMethod === 'wallet' ? <Wallet size={20} /> : <CreditCard size={20} />}
                    {paymentMethod === 'wallet' && !canAfford ? 'Nedostatek prostředků' : 'Zaplatit a Objednat'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
  };

  // Helper icon for Listings since Store is not in Lucide by default (using ShoppingBag or similar)
  const Store = ShoppingBag; 

  const renderProfile = () => {
    const tabs = [
      { id: 'orders', label: 'Moje Objednávky', icon: Package },
      { id: 'wishlist', label: 'Seznam přání', icon: Heart },
      { id: 'listings', label: 'Moje Nabídky', icon: Store },
      { id: 'wallet', label: 'Peněženka', icon: Wallet },
      { id: 'settings', label: 'Nastavení', icon: Settings },
    ];

    return (
    <div className="min-h-screen bg-deep-purple pb-20">
      
      {/* Hero Header */}
      <div className="relative mb-20">
         {/* Cover Image */}
         <div className="h-64 w-full bg-gradient-to-r from-purple-900 via-indigo-900 to-black relative overflow-hidden">
             <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-30"></div>
             <div className="absolute bottom-0 w-full h-32 bg-gradient-to-t from-deep-purple to-transparent"></div>
         </div>

         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="flex flex-col md:flex-row items-end -mt-20 gap-8">
               {/* Avatar */}
               <div className="relative group">
                  <div className="w-40 h-40 rounded-3xl p-1 bg-gradient-to-br from-gold to-purple-600 shadow-2xl relative z-10">
                     <img src={user.avatar} alt={user.name} className="w-full h-full object-cover rounded-[20px] bg-black" />
                  </div>
                  <button className="absolute bottom-2 right-2 z-20 bg-black/60 p-2 rounded-full text-white hover:bg-gold hover:text-black transition-colors border border-white/10">
                    <Camera size={16} />
                  </button>
                  <div className="absolute -top-3 -right-3 z-20 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full border-2 border-deep-purple shadow-lg">
                    Level {user.level}
                  </div>
               </div>

               {/* User Info */}
               <div className="flex-grow pb-4 w-full md:w-auto text-center md:text-left">
                  <div className="flex flex-col md:flex-row md:items-center gap-4 mb-2 justify-center md:justify-start">
                     <h1 className="text-4xl font-serif text-white font-bold">{user.name}</h1>
                     <span className="px-3 py-1 bg-gold/10 text-gold rounded-full border border-gold/20 flex items-center gap-1 text-sm font-bold w-fit mx-auto md:mx-0">
                       <Star size={14} fill="currentColor" /> Prémiový Sběratel
                     </span>
                  </div>
                  <p className="text-gray-400 flex items-center gap-2 justify-center md:justify-start mb-4">
                    <MapPin size={14} /> {user.city}, Česká republika • Členem od 2023
                  </p>
                  
                  {/* Enhanced XP Bar */}
                  <div className="max-w-md mx-auto md:mx-0 relative">
                     <div className="flex justify-between text-xs text-gold font-bold mb-1 uppercase tracking-wider">
                        <span>XP Progress</span>
                        <span>{Math.round((user.xp / user.nextLevelXp) * 100)}%</span>
                     </div>
                     <div className="relative h-5 bg-black/60 rounded-full overflow-hidden border border-white/10 shadow-inner">
                        <div 
                          className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-600 via-purple-500 to-gold transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(212,175,55,0.5)]"
                          style={{ width: `${(user.xp / user.nextLevelXp) * 100}%` }}
                        >
                           <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                           <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.1)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.1)_50%,rgba(255,255,255,0.1)_75%,transparent_75%,transparent)] bg-[length:10px_10px]"></div>
                        </div>
                        <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white drop-shadow-md">
                          {user.xp} / {user.nextLevelXp} XP
                        </div>
                     </div>
                  </div>
               </div>

               {/* Action Buttons */}
               <div className="flex gap-3 pb-4">
                  <button 
                    onClick={() => setProfileTab('settings')}
                    className="px-6 py-3 bg-white/5 border border-white/10 rounded-xl text-white hover:bg-white/10 hover:border-white/30 transition-all font-bold flex items-center gap-2"
                  >
                    <Edit2 size={16} /> Upravit
                  </button>
                  <button className="px-6 py-3 bg-white/5 border border-white/10 rounded-xl text-white hover:bg-red-500/20 hover:border-red-500/50 hover:text-red-400 transition-all font-bold">
                    <LogOut size={20} />
                  </button>
               </div>
            </div>
         </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
           
           {/* Sidebar Navigation */}
           <div className="lg:col-span-1 space-y-6">
              {/* Stats Cards Small */}
              <div className="grid grid-cols-2 gap-3">
                 <div className="bg-white/5 border border-white/10 p-4 rounded-2xl text-center">
                    <span className="block text-2xl font-serif text-white font-bold">{orders.length}</span>
                    <span className="text-xs text-gray-500 uppercase tracking-wider">Objednávky</span>
                 </div>
                 <div className="bg-white/5 border border-white/10 p-4 rounded-2xl text-center">
                    <span className="block text-2xl font-serif text-white font-bold">{wishlist.length}</span>
                    <span className="text-xs text-gray-500 uppercase tracking-wider">Oblíbené</span>
                 </div>
              </div>

              {/* Navigation Menu */}
              <div className="bg-deep-purple-light border border-white/5 rounded-2xl p-2 overflow-hidden flex flex-col gap-1">
                 {tabs.map((tab) => {
                   const Icon = tab.icon as any;
                   const isActive = profileTab === tab.id;
                   return (
                     <button
                       key={tab.id}
                       onClick={() => setProfileTab(tab.id as any)}
                       className={`w-full flex items-center gap-4 px-5 py-4 rounded-xl transition-all duration-300 group relative overflow-hidden ${
                         isActive 
                           ? 'bg-gradient-to-r from-gold to-yellow-500 text-black font-bold shadow-[0_0_20px_rgba(212,175,55,0.3)]' 
                           : 'bg-transparent text-gray-400 hover:bg-white/5 hover:text-white border border-transparent hover:border-white/5'
                       }`}
                     >
                       <Icon size={20} className={isActive ? 'animate-pulse' : 'group-hover:scale-110 transition-transform'} />
                       <span className="relative z-10">{tab.label}</span>
                       {tab.id === 'wallet' && (
                         <span className={`ml-auto text-xs font-mono opacity-80 ${isActive ? 'text-black' : 'text-gold'}`}>
                           {user.balance.toLocaleString()} Kč
                         </span>
                       )}
                       {isActive && <div className="absolute left-0 top-0 h-full w-1 bg-white/50"></div>}
                     </button>
                   );
                 })}
              </div>

              {/* Support Banner */}
              <div className="bg-gradient-to-br from-blue-900/40 to-purple-900/40 border border-white/10 rounded-2xl p-6 text-center">
                 <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4 text-white">
                   <Info size={24} />
                 </div>
                 <h3 className="text-white font-bold mb-2">Potřebujete pomoc?</h3>
                 <p className="text-xs text-gray-400 mb-4">Náš tým podpory je tu pro vás 24/7.</p>
                 <button onClick={() => setInfoPage(InfoPage.CONTACT)} className="text-sm text-neon-blue font-bold hover:underline">Kontaktovat podporu</button>
              </div>
           </div>

           {/* Main Content Area */}
           <div className="lg:col-span-3">
              <div className="bg-deep-purple-light border border-white/5 rounded-3xl p-6 md:p-8 min-h-[500px] animate-fade-in relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-96 h-96 bg-gold/5 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

                 {/* ORDERS TAB */}
                 {profileTab === 'orders' && (
                    <div className="space-y-6 relative z-10">
                       <h2 className="text-2xl font-serif text-white font-bold mb-6 flex items-center gap-3">
                         <Package className="text-gold" /> Historie Objednávek
                       </h2>
                       
                       {orders.length > 0 ? orders.map(order => (
                        <div key={order.id} className="bg-black/20 rounded-2xl border border-white/5 p-6 hover:border-white/20 transition-all group">
                          <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4 border-b border-white/5 pb-4">
                             <div>
                               <div className="flex items-center gap-3 mb-1">
                                 <h3 className="text-white font-bold group-hover:text-gold transition-colors">{order.id}</h3>
                                 <span className="text-xs text-gray-500 bg-white/5 px-2 py-0.5 rounded">{order.date}</span>
                               </div>
                               <p className="text-sm text-gray-400">Celkem: <span className="text-white font-mono">{order.total.toLocaleString()} Kč</span></p>
                             </div>
                             <div className={`flex items-center gap-2 px-4 py-2 rounded-full border border-white/5 bg-white/5 text-sm font-bold ${getStatusColor(order.status)}`}>
                                {order.status === 'Processing' && <Clock size={16} />}
                                {order.status === 'Shipped' && <Truck size={16} />}
                                {order.status === 'Delivered' && <CheckCircle size={16} />}
                                <span>{order.status === 'Processing' ? 'Zpracovává se' : order.status === 'Shipped' ? 'Odesláno' : 'Doručeno'}</span>
                             </div>
                          </div>
                          
                          <div className="space-y-3">
                             {order.items.map((item, idx) => (
                               <div key={idx} className="flex items-center gap-4">
                                  <img src={item.image} alt={item.name} className="w-12 h-16 object-cover rounded border border-white/10" />
                                  <div>
                                     <p className="text-white font-bold text-sm">{item.name}</p>
                                     <p className="text-xs text-gray-500">{item.set} • {item.quantity} ks</p>
                                  </div>
                                  <div className="ml-auto">
                                     <button className="text-xs text-gold border border-gold/30 px-3 py-1 rounded hover:bg-gold hover:text-black transition-colors">
                                       Zobrazit
                                     </button>
                                  </div>
                               </div>
                             ))}
                          </div>
                          
                          <div className="mt-6 pt-4 border-t border-white/5 flex gap-3">
                             <button className="flex-1 py-2 bg-white/5 rounded-lg text-sm font-bold text-gray-300 hover:bg-white/10 hover:text-white transition-colors">Faktura</button>
                             <button className="flex-1 py-2 bg-white/5 rounded-lg text-sm font-bold text-gray-300 hover:bg-white/10 hover:text-white transition-colors">Sledovat zásilku</button>
                          </div>
                        </div>
                       )) : (
                          <div className="text-center py-20 bg-black/20 rounded-2xl border border-dashed border-white/10">
                             <Package className="mx-auto text-gray-600 mb-4" size={48} />
                             <p className="text-gray-400">Nemáte žádné objednávky.</p>
                             <button onClick={() => setView(ViewState.MARKETPLACE)} className="mt-4 text-gold hover:underline">Začít nakupovat</button>
                          </div>
                       )}
                    </div>
                 )}

                 {/* WISHLIST TAB */}
                 {profileTab === 'wishlist' && (
                    <div className="space-y-6 relative z-10">
                       <h2 className="text-2xl font-serif text-white font-bold mb-6 flex items-center gap-3">
                         <Heart className="text-gold" /> Seznam přání
                       </h2>
                       
                       {wishlistItems.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {wishlistItems.map(card => (
                              <div 
                                key={card.id} 
                                onClick={() => setSelectedCard(card)}
                                className="bg-black/20 rounded-xl overflow-hidden border border-white/10 hover:border-gold/50 transition-all cursor-pointer group hover:-translate-y-1 hover:shadow-lg relative"
                              >
                                <button 
                                  onClick={(e) => { e.stopPropagation(); toggleWishlist(card.id); }}
                                  className="absolute top-2 right-2 z-20 p-2 bg-black/60 rounded-full text-red-500 hover:bg-red-500 hover:text-white transition-colors"
                                >
                                  <Trash2 size={14} />
                                </button>
                                <div className="aspect-[3/4] relative overflow-hidden">
                                  <img src={card.image} alt={card.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60"></div>
                                  <div className="absolute bottom-3 left-3">
                                    <span className="text-gold font-bold bg-black/60 px-2 py-1 rounded backdrop-blur text-sm">{card.price.toLocaleString('cs-CZ')} Kč</span>
                                  </div>
                                </div>
                                <div className="p-4">
                                  <h3 className="text-white font-bold text-sm truncate font-serif">{card.name}</h3>
                                  <p className="text-xs text-gray-400 mt-1">{card.set}</p>
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); addToCart(card); }}
                                    className="w-full mt-3 py-2 bg-white/5 hover:bg-gold hover:text-black rounded-lg text-xs font-bold transition-colors border border-white/10"
                                  >
                                    Do košíku
                                  </button>
                                </div>
                              </div>
                            ))}
                        </div>
                       ) : (
                          <div className="text-center py-20 bg-black/20 rounded-2xl border border-dashed border-white/10">
                             <Heart className="mx-auto text-gray-600 mb-4" size={48} />
                             <p className="text-gray-400">Váš seznam přání je prázdný.</p>
                          </div>
                       )}
                    </div>
                 )}

                 {/* WALLET TAB */}
                 {profileTab === 'wallet' && (
                    <div className="space-y-8 relative z-10">
                       <h2 className="text-2xl font-serif text-white font-bold flex items-center gap-3">
                         <Wallet className="text-gold" /> Peněženka
                       </h2>

                       {/* Balance Card */}
                       <div className="bg-gradient-to-br from-gray-900 to-black border border-white/10 rounded-3xl p-8 relative overflow-hidden shadow-2xl">
                          <div className="absolute top-0 right-0 w-64 h-64 bg-gold/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                             <div>
                                <p className="text-gray-400 text-sm uppercase tracking-widest mb-1">Aktuální zůstatek</p>
                                <h3 className="text-5xl font-mono text-white font-bold tracking-tighter">{user.balance.toLocaleString('cs-CZ')} <span className="text-gold text-2xl">CZK</span></h3>
                             </div>
                             <div className="flex gap-3">
                                <button className="px-6 py-3 bg-gold text-black font-bold rounded-xl hover:bg-yellow-500 transition-colors flex items-center gap-2 shadow-lg shadow-gold/20">
                                  <Plus size={18} /> Vložit prostředky
                                </button>
                                <button className="px-6 py-3 bg-white/10 text-white font-bold rounded-xl hover:bg-white/20 transition-colors border border-white/10">
                                  Výběr
                                </button>
                             </div>
                          </div>
                       </div>

                       {/* Transaction History */}
                       <div>
                          <h3 className="text-lg text-white font-bold mb-4">Historie transakcí</h3>
                          <div className="bg-black/20 rounded-2xl border border-white/5 overflow-hidden">
                             {[
                               { id: 'TX-9982', type: 'Purchase', desc: 'Nákup - Charizard Holo', amount: -85000, date: '15.05.2024' },
                               { id: 'TX-9981', type: 'Deposit', desc: 'Vklad kartou', amount: +100000, date: '14.05.2024' },
                               { id: 'TX-9980', type: 'Sale', desc: 'Prodej - Pikachu Promo', amount: +12500, date: '10.05.2024' },
                             ].map((tx, idx) => (
                               <div key={idx} className="flex items-center justify-between p-4 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                                  <div className="flex items-center gap-4">
                                     <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.type === 'Deposit' || tx.type === 'Sale' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                                       {tx.type === 'Deposit' || tx.type === 'Sale' ? <ArrowRight className="rotate-45" size={18} /> : <ArrowRight className="-rotate-45" size={18} />}
                                     </div>
                                     <div>
                                        <p className="text-white font-bold text-sm">{tx.desc}</p>
                                        <p className="text-xs text-gray-500">{tx.date} • {tx.id}</p>
                                     </div>
                                  </div>
                                  <span className={`font-mono font-bold ${tx.amount > 0 ? 'text-green-500' : 'text-white'}`}>
                                    {tx.amount > 0 ? '+' : ''}{tx.amount.toLocaleString()} Kč
                                  </span>
                               </div>
                             ))}
                          </div>
                       </div>
                    </div>
                 )}

                 {/* SETTINGS TAB */}
                 {profileTab === 'settings' && (
                    <div className="space-y-8 relative z-10 max-w-3xl">
                       <h2 className="text-2xl font-serif text-white font-bold mb-6 flex items-center gap-3">
                         <Settings className="text-gold" /> Nastavení Profilu
                       </h2>

                       <div className="space-y-6">
                          <div className="bg-black/20 p-6 rounded-2xl border border-white/5">
                             <h3 className="text-white font-bold mb-4 flex items-center gap-2"><User size={18} /> Osobní Údaje</h3>
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                   <label className="text-xs text-gray-500 uppercase">Jméno</label>
                                   <input type="text" defaultValue={user.name} className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:border-gold outline-none" />
                                </div>
                                <div className="space-y-1">
                                   <label className="text-xs text-gray-500 uppercase">Email</label>
                                   <input type="email" defaultValue={user.email} className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:border-gold outline-none" />
                                </div>
                                <div className="space-y-1">
                                   <label className="text-xs text-gray-500 uppercase">Telefon</label>
                                   <input type="tel" defaultValue={user.phone} className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:border-gold outline-none" />
                                </div>
                             </div>
                          </div>

                          <div className="bg-black/20 p-6 rounded-2xl border border-white/5">
                             <h3 className="text-white font-bold mb-4 flex items-center gap-2"><MapPin size={18} /> Adresa Doručení</h3>
                             <div className="space-y-4">
                                <div className="space-y-1">
                                   <label className="text-xs text-gray-500 uppercase">Ulice a číslo</label>
                                   <input type="text" defaultValue={user.address} className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:border-gold outline-none" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                  <div className="space-y-1">
                                     <label className="text-xs text-gray-500 uppercase">Město</label>
                                     <input type="text" defaultValue={user.city} className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:border-gold outline-none" />
                                  </div>
                                  <div className="space-y-1">
                                     <label className="text-xs text-gray-500 uppercase">PSČ</label>
                                     <input type="text" defaultValue={user.zip} className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:border-gold outline-none" />
                                  </div>
                                </div>
                             </div>
                          </div>

                          <div className="bg-black/20 p-6 rounded-2xl border border-white/5">
                             <h3 className="text-white font-bold mb-4 flex items-center gap-2"><Bell size={18} /> Notifikace</h3>
                             <div className="space-y-4">
                                {[
                                  { label: 'E-mailová upozornění na nové objednávky', desc: 'Dostávejte aktualizace stavu vašich nákupů.' },
                                  { label: 'Marketingové nabídky', desc: 'Buďte první, kdo se dozví o slevách a dropu karet.' },
                                  { label: 'Upozornění ze seznamu přání', desc: 'Dáme vědět, když se naskladní karta, kterou sledujete.' }
                                ].map((notif, i) => (
                                  <div key={i} className="flex items-center justify-between">
                                     <div>
                                        <p className="text-white font-medium text-sm">{notif.label}</p>
                                        <p className="text-xs text-gray-500">{notif.desc}</p>
                                     </div>
                                     <div className="relative inline-block w-10 mr-2 align-middle select-none transition duration-200 ease-in">
                                        <input type="checkbox" defaultChecked className="toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 appearance-none cursor-pointer checked:bg-gold checked:right-0 right-5" />
                                        <label className="toggle-label block overflow-hidden h-5 rounded-full bg-gray-700 cursor-pointer"></label>
                                     </div>
                                  </div>
                                ))}
                             </div>
                          </div>
                          
                          <div className="flex justify-end gap-4 pt-4">
                             <button className="px-6 py-3 rounded-xl border border-white/10 text-gray-300 hover:text-white hover:bg-white/5 font-bold transition-colors">Zrušit</button>
                             <button className="px-8 py-3 bg-gold text-black rounded-xl font-bold hover:bg-yellow-500 shadow-lg shadow-gold/20 transition-colors">Uložit změny</button>
                          </div>
                       </div>
                    </div>
                 )}

                 {/* LISTINGS TAB (Existing simplified logic) */}
                 {profileTab === 'listings' && (
                    <div className="space-y-6 relative z-10">
                        <h2 className="text-2xl font-serif text-white font-bold mb-6 flex items-center gap-3">
                         <Store className="text-gold" /> Moje Nabídky
                       </h2>
                       {/* ... existing listing render logic logic ... */}
                        {myListings.length > 0 ? (
                          <div className="space-y-4">
                            {myListings.map(listing => (
                                <div key={listing.id} className="bg-black/20 rounded-xl border border-white/5 p-4 flex flex-col md:flex-row gap-6 items-center">
                                  <img src={listing.imagePreview} alt={listing.cardName} className="w-20 h-28 object-cover rounded border border-white/10" />
                                  <div className="flex-grow text-center md:text-left">
                                      <h3 className="text-white font-bold font-serif text-lg">{listing.cardName}</h3>
                                      <p className="text-gray-400 text-sm mb-2">{listing.condition} • {listing.date}</p>
                                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${listing.status === 'Active' ? 'bg-green-500/10 text-green-500' : listing.status === 'Pending' ? 'bg-yellow-500/10 text-yellow-500' : 'bg-gray-500/10 text-gray-500'}`}>
                                        {listing.status === 'Active' ? 'Aktivní' : listing.status === 'Pending' ? 'Čeká na ověření' : 'Prodáno'}
                                      </span>
                                  </div>
                                  <div className="text-right">
                                      <p className="text-2xl text-gold font-bold font-mono mb-2">{listing.price.toLocaleString('cs-CZ')} Kč</p>
                                      <div className="flex gap-2 justify-end">
                                        <button className="text-xs text-gray-400 hover:text-white border border-white/10 px-4 py-2 rounded hover:bg-white/5 transition-colors">Upravit</button>
                                        <button className="text-xs text-red-400 hover:text-red-300 border border-red-900/30 px-2 py-2 rounded hover:bg-red-900/20 transition-colors"><Trash2 size={14} /></button>
                                      </div>
                                  </div>
                                </div>
                            ))}
                          </div>
                        ) : (
                          <div className="glass-panel rounded-2xl p-16 text-center text-gray-500 border-dashed border-2 border-white/10">
                              <DollarSign className="mx-auto mb-6 text-gray-700" size={56} />
                              <p className="text-xl mb-6 font-serif">Zatím nic neprodáváte.</p>
                              <button onClick={() => setView(ViewState.SELL)} className="bg-gold text-black font-bold py-3 px-8 rounded-lg hover:bg-yellow-500 transition-colors mt-4">Začít prodávat</button>
                          </div>
                        )}
                    </div>
                 )}

              </div>
           </div>
        </div>
      </div>
    </div>
  );
  };

  const renderSell = () => (
    <div className="min-h-screen bg-deep-purple py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-serif text-white font-bold mb-4">Prodejte své karty</h1>
          <p className="text-gray-400">Získejte nejlepší cenu za své vzácné kousky. Rychlé ověření a okamžitá výplata.</p>
        </div>

        <form onSubmit={handleSellSubmit} className="glass-panel p-8 rounded-2xl border border-white/10 space-y-6">
           <div className="space-y-2">
             <label className="text-sm font-bold text-gray-300 uppercase tracking-wide">Název Karty</label>
             <input 
               required
               type="text" 
               value={sellForm.cardName}
               onChange={e => setSellForm({...sellForm, cardName: e.target.value})}
               className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white focus:border-gold outline-none transition-colors"
               placeholder="např. Charizard Holo Base Set"
             />
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                 <label className="text-sm font-bold text-gray-300 uppercase tracking-wide">Cena (Kč)</label>
                 <input 
                   required
                   type="number" 
                   value={sellForm.price}
                   onChange={e => setSellForm({...sellForm, price: e.target.value})}
                   className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white focus:border-gold outline-none transition-colors"
                   placeholder="0"
                 />
              </div>
              <div className="space-y-2">
                 <label className="text-sm font-bold text-gray-300 uppercase tracking-wide">Stav</label>
                 <select 
                   value={sellForm.condition}
                   onChange={e => setSellForm({...sellForm, condition: e.target.value})}
                   className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white focus:border-gold outline-none transition-colors appearance-none"
                 >
                   {['NM', 'LP', 'MP', 'HP'].map(c => <option key={c} value={c}>{c}</option>)}
                 </select>
              </div>
           </div>

           <div className="space-y-2">
             <label className="text-sm font-bold text-gray-300 uppercase tracking-wide">Popis</label>
             <textarea 
               value={sellForm.description}
               onChange={e => setSellForm({...sellForm, description: e.target.value})}
               className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white focus:border-gold outline-none transition-colors min-h-[150px]"
               placeholder="Detaily o stavu, historii karty..."
             />
           </div>

           <div className="pt-4">
             <button type="submit" className="w-full py-4 bg-gold text-black font-bold text-lg rounded-xl hover:bg-yellow-500 transition-all shadow-[0_0_20px_rgba(212,175,55,0.2)] hover:shadow-[0_0_30px_rgba(212,175,55,0.4)]">
               Odeslat k ověření
             </button>
           </div>
        </form>
      </div>
    </div>
  );

  const renderCommunity = () => (
    <div className="min-h-screen bg-deep-purple py-12 px-4">
       <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-end mb-8">
             <div>
                <h1 className="text-4xl font-serif text-white font-bold mb-2">Komunita</h1>
                <p className="text-gray-400">Diskutujte o trendech, chlubte se úlovky a raďte se s ostatními.</p>
             </div>
             <button 
               onClick={() => setShowNewTopicModal(true)}
               className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl border border-white/10 transition-colors flex items-center gap-2"
             >
               <MessageSquare size={18} /> Nové Téma
             </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
             <div className="lg:col-span-2 space-y-4">
                {forumTopics.map(topic => (
                  <div key={topic.id} className="bg-white/5 border border-white/10 p-6 rounded-xl hover:border-gold/30 transition-colors group cursor-pointer">
                     <div className="flex justify-between items-start mb-2">
                        <span className="text-xs font-bold text-gold bg-gold/10 px-2 py-0.5 rounded border border-gold/20">{topic.tag}</span>
                        <span className="text-xs text-gray-500">{topic.views} zobrazení</span>
                     </div>
                     <h3 className="text-lg text-white font-bold mb-2 group-hover:text-gold transition-colors">{topic.title}</h3>
                     <div className="flex items-center gap-4 text-sm text-gray-400">
                        <span className="flex items-center gap-1"><User size={14} /> {topic.author}</span>
                        <span className="flex items-center gap-1"><MessageSquare size={14} /> {topic.replies} odpovědí</span>
                     </div>
                  </div>
                ))}
             </div>
             
             <div className="space-y-6">
                <div className="bg-deep-purple-light p-6 rounded-xl border border-white/10">
                   <h3 className="text-white font-bold mb-4 flex items-center gap-2"><Trophy className="text-gold" size={18} /> Top Přispěvatelé</h3>
                   <ul className="space-y-3">
                      {['PokeInvestor_CZ', 'ManaAddict', 'CardGuardian'].map((user, i) => (
                         <li key={i} className="flex items-center gap-3">
                            <span className="text-gray-500 font-mono text-sm">#{i+1}</span>
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-700 to-black border border-white/10"></div>
                            <span className="text-white text-sm font-bold">{user}</span>
                         </li>
                      ))}
                   </ul>
                </div>

                <div className="bg-deep-purple-light p-6 rounded-xl border border-white/10">
                   <h3 className="text-white font-bold mb-4 flex items-center gap-2"><Calendar className="text-gold" size={18} /> Nadcházející Akce</h3>
                   <ul className="space-y-4">
                      {upcomingEvents.map(event => (
                         <li key={event.id} className="border-l-2 border-white/10 pl-3 hover:border-gold transition-colors">
                            <span className="block text-xs text-gold font-bold uppercase">{event.date}</span>
                            <span className="block text-white text-sm font-bold">{event.name}</span>
                            <span className="block text-xs text-gray-500">{event.location}</span>
                         </li>
                      ))}
                   </ul>
                </div>
             </div>
          </div>
       </div>

       {showNewTopicModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
             <div className="bg-deep-purple w-full max-w-lg rounded-2xl border border-white/10 p-6 shadow-2xl">
                <h3 className="text-2xl text-white font-bold mb-4">Vytvořit nové téma</h3>
                <form onSubmit={handleCreateTopic}>
                   <input 
                     autoFocus
                     type="text" 
                     value={newTopicTitle}
                     onChange={e => setNewTopicTitle(e.target.value)}
                     placeholder="Nadpis tématu..."
                     className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white mb-6 focus:border-gold outline-none"
                   />
                   <div className="flex justify-end gap-3">
                      <button type="button" onClick={() => setShowNewTopicModal(false)} className="px-4 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors">Zrušit</button>
                      <button type="submit" disabled={!newTopicTitle.trim()} className="px-6 py-2 bg-gold text-black font-bold rounded-lg hover:bg-yellow-500 disabled:opacity-50">Vytvořit</button>
                   </div>
                </form>
             </div>
          </div>
       )}
    </div>
  );

  const renderInfoPages = () => {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-deep-purple animate-fade-in pb-20">
        <div className="max-w-5xl mx-auto px-4 py-12">
          {/* Header with Back Button */}
          <div className="flex justify-between items-center mb-12">
            <button 
              onClick={() => setInfoPage(InfoPage.NONE)} 
              className="flex items-center gap-2 text-gray-400 hover:text-gold transition-colors"
            >
              <ChevronLeft size={20} /> Zpět
            </button>
            <div className="text-2xl font-serif font-bold text-white tracking-widest">
              BOHEMIA<span className="text-gold">VAULT</span>
            </div>
          </div>

          {infoPage === InfoPage.ABOUT && (
            <div className="space-y-16">
              <div className="text-center max-w-3xl mx-auto">
                <h1 className="text-5xl font-serif text-white font-bold mb-6">O Nás</h1>
                <p className="text-xl text-gray-300 leading-relaxed">
                  Bohemia TCG Vault vznikl z vášně pro sběratelství a touhy povýšit obchodování s kartami na novou úroveň.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                <div className="space-y-6">
                  <h3 className="text-3xl font-serif text-white font-bold">Naše Mise</h3>
                  <p className="text-gray-400 leading-relaxed">
                    Věříme, že každá karta má svůj příběh. Naším cílem je poskytnout bezpečné, transparentní a technologicky vyspělé prostředí pro sběratele všech úrovní. Spojujeme tradiční sběratelství s moderními nástroji AI pro analýzu trhu.
                  </p>
                  <ul className="space-y-4">
                    {[
                      "Garance pravosti každé karty",
                      "Transparentní tržní data",
                      "Bezpečné a pojištěné doručení",
                      "Komunita nadšenců"
                    ].map((item, i) => (
                      <li key={i} className="flex items-center gap-3 text-gold">
                        <CheckCircle size={20} /> <span className="text-white">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="relative h-96 rounded-2xl overflow-hidden shadow-2xl border border-white/10 group">
                  <img 
                    src="https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=1000&auto=format&fit=crop" 
                    alt="Collection" 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-deep-purple via-transparent to-transparent opacity-80"></div>
                </div>
              </div>
            </div>
          )}

          {infoPage === InfoPage.BLOG && (
            <div className="space-y-12">
              <div className="text-center">
                <h1 className="text-5xl font-serif text-white font-bold mb-6">Blog & Novinky</h1>
                <p className="text-gray-400">Nejnovější trendy ze světa TCG, investiční tipy a zajímavosti.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {BLOG_POSTS.map(post => (
                  <div key={post.id} className="group bg-white/5 border border-white/10 rounded-xl overflow-hidden hover:border-gold/50 transition-all cursor-pointer hover:-translate-y-1">
                    <div className="h-48 overflow-hidden relative">
                      <img src={post.image} alt={post.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      <div className="absolute top-4 left-4 bg-black/60 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-gold border border-gold/20">
                        {post.category}
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                        <Calendar size={12} /> {post.date} • {post.readTime}
                      </div>
                      <h3 className="text-xl font-bold text-white mb-3 group-hover:text-gold transition-colors line-clamp-2">{post.title}</h3>
                      <p className="text-gray-400 text-sm mb-4 line-clamp-3">{post.excerpt}</p>
                      <div className="flex items-center gap-2 text-sm text-gray-300 font-bold">
                        Číst více <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {infoPage === InfoPage.CONTACT && (
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-16">
                <h1 className="text-5xl font-serif text-white font-bold mb-6">Kontaktujte Nás</h1>
                <p className="text-gray-400">Máte dotaz ohledně objednávky, prodeje karet nebo spolupráce? Jsme tu pro vás.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-8">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 bg-gold/10 rounded-full flex items-center justify-center text-gold border border-gold/20 flex-shrink-0">
                      <Mail size={24} />
                    </div>
                    <div>
                      <h4 className="text-white font-bold text-lg mb-1">Email</h4>
                      <p className="text-gray-400 text-sm mb-2">Pro obecné dotazy a podporu.</p>
                      <a href="mailto:podpora@bohemiavault.cz" className="text-gold font-bold hover:underline">podpora@bohemiavault.cz</a>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="w-12 h-12 bg-gold/10 rounded-full flex items-center justify-center text-gold border border-gold/20 flex-shrink-0">
                      <MapPin size={24} />
                    </div>
                    <div>
                      <h4 className="text-white font-bold text-lg mb-1">Showroom & Kancelář</h4>
                      <p className="text-gray-400 text-sm mb-2">Přijďte se podívat na nejvzácnější kousky osobně.</p>
                      <p className="text-white">Václavské náměstí 1</p>
                      <p className="text-white">110 00 Praha 1</p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="w-12 h-12 bg-gold/10 rounded-full flex items-center justify-center text-gold border border-gold/20 flex-shrink-0">
                      <Clock size={24} />
                    </div>
                    <div>
                      <h4 className="text-white font-bold text-lg mb-1">Otevírací Doba</h4>
                      <div className="text-gray-400 text-sm grid grid-cols-2 gap-x-8">
                        <span>Po - Pá:</span> <span className="text-white">10:00 - 18:00</span>
                        <span>So:</span> <span className="text-white">10:00 - 14:00</span>
                        <span>Ne:</span> <span className="text-white">Zavřeno</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white/5 p-8 rounded-2xl border border-white/10">
                  <h3 className="text-xl text-white font-bold mb-6">Napište nám</h3>
                  <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); addToast("Zpráva odeslána! Ozveme se brzy."); }}>
                    <div>
                      <label className="block text-xs text-gray-400 uppercase mb-1">Jméno</label>
                      <input type="text" className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:border-gold outline-none" placeholder="Vaše jméno" />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-400 uppercase mb-1">Email</label>
                      <input type="email" className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:border-gold outline-none" placeholder="vas@email.cz" />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-400 uppercase mb-1">Zpráva</label>
                      <textarea rows={4} className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:border-gold outline-none resize-none" placeholder="Jak vám můžeme pomoci?"></textarea>
                    </div>
                    <button type="submit" className="w-full bg-gold text-black font-bold py-3 rounded-lg hover:bg-yellow-500 transition-colors flex items-center justify-center gap-2">
                      <Send size={18} /> Odeslat zprávu
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={`min-h-screen bg-black text-white selection:bg-gold/30 font-sans ${mobileMenuOpen ? 'overflow-hidden' : ''}`}>
      
      {/* Navbar */}
      <nav className={`fixed w-full z-40 transition-all duration-300 border-b border-white/5 ${scrolled ? 'bg-deep-purple/90 backdrop-blur-md py-3' : 'bg-transparent py-5'}`}>
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center">
               {/* Logo */}
               <div className="flex items-center gap-2 cursor-pointer" onClick={() => { setView(ViewState.HOME); setInfoPage(InfoPage.NONE); }}>
                  <div className="w-10 h-10 bg-gold rounded-lg flex items-center justify-center transform rotate-3 shadow-[0_0_15px_rgba(212,175,55,0.4)]">
                     <span className="text-black font-black text-xl font-serif">B</span>
                  </div>
                  <span className="text-xl font-bold font-serif tracking-tight text-white">BOHEMIA<span className="text-gold">VAULT</span></span>
               </div>

               {/* Desktop Menu */}
               <div className="hidden md:flex items-center gap-8">
                  {[
                    { id: ViewState.HOME, label: 'Domů' },
                    { id: ViewState.MARKETPLACE, label: 'Tržiště' },
                    { id: ViewState.SELL, label: 'Prodej' },
                    { id: ViewState.COMMUNITY, label: 'Komunita' },
                  ].map(item => (
                    <button 
                      key={item.id}
                      onClick={() => { setView(item.id); setInfoPage(InfoPage.NONE); }}
                      className={`text-sm font-bold uppercase tracking-widest hover:text-gold transition-colors ${view === item.id && infoPage === InfoPage.NONE ? 'text-gold' : 'text-gray-300'}`}
                    >
                      {item.label}
                    </button>
                  ))}
               </div>

               {/* Icons */}
               <div className="flex items-center gap-4">
                  <button className="relative group p-2" onClick={() => { setView(ViewState.CHECKOUT); setInfoPage(InfoPage.NONE); }}>
                     <div ref={cartIconRef} className={`transition-transform duration-300 ${cartBump ? 'scale-125 text-gold' : 'text-white'}`}>
                        <ShoppingBag size={24} />
                     </div>
                     {cart.length > 0 && (
                       <span className="absolute -top-1 -right-1 w-5 h-5 bg-gold text-black text-[10px] font-bold flex items-center justify-center rounded-full animate-bounce-in">
                         {cart.reduce((a,c) => a + c.quantity, 0)}
                       </span>
                     )}
                  </button>
                  
                  <button 
                    onClick={() => { setView(ViewState.PROFILE); setInfoPage(InfoPage.NONE); }}
                    className={`p-2 rounded-full border transition-all ${view === ViewState.PROFILE && infoPage === InfoPage.NONE ? 'border-gold text-gold bg-gold/10' : 'border-white/10 text-white hover:border-white/30'}`}
                  >
                     <User size={20} />
                  </button>

                  <button 
                    className="md:hidden text-white"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  >
                     {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                  </button>
               </div>
            </div>
         </div>

         {/* Mobile Menu */}
         {mobileMenuOpen && (
           <div className="md:hidden absolute top-full left-0 w-full bg-deep-purple border-b border-white/10 p-4 flex flex-col gap-4 shadow-2xl animate-slide-in-down h-screen">
              {[
                { id: ViewState.HOME, label: 'Domů' },
                { id: ViewState.MARKETPLACE, label: 'Tržiště' },
                { id: ViewState.SELL, label: 'Prodej' },
                { id: ViewState.COMMUNITY, label: 'Komunita' },
              ].map(item => (
                <button 
                  key={item.id}
                  onClick={() => { setView(item.id); setInfoPage(InfoPage.NONE); setMobileMenuOpen(false); }}
                  className={`text-left text-lg font-bold py-2 ${view === item.id ? 'text-gold' : 'text-gray-300'}`}
                >
                  {item.label}
                </button>
              ))}
              <div className="border-t border-white/10 pt-4 mt-2">
                 <button onClick={() => { setInfoPage(InfoPage.ABOUT); setMobileMenuOpen(false); }} className="block w-full text-left py-2 text-gray-400">O Nás</button>
                 <button onClick={() => { setInfoPage(InfoPage.BLOG); setMobileMenuOpen(false); }} className="block w-full text-left py-2 text-gray-400">Blog</button>
                 <button onClick={() => { setInfoPage(InfoPage.CONTACT); setMobileMenuOpen(false); }} className="block w-full text-left py-2 text-gray-400">Kontakt</button>
              </div>
           </div>
         )}
      </nav>

      {/* Main Content */}
      <main className="pt-20">
         {infoPage !== InfoPage.NONE ? renderInfoPages() : (
           <>
             {view === ViewState.HOME && renderHome()}
             {view === ViewState.MARKETPLACE && renderMarketplace()}
             {view === ViewState.CHECKOUT && renderCheckout()}
             {view === ViewState.PROFILE && renderProfile()}
             {view === ViewState.SELL && renderSell()}
             {view === ViewState.COMMUNITY && renderCommunity()}
           </>
         )}
      </main>

      {/* Footer */}
      <footer className="bg-black border-t border-white/10 pt-16 pb-8">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
               <div>
                  <div className="flex items-center gap-2 mb-6 cursor-pointer" onClick={() => { setView(ViewState.HOME); setInfoPage(InfoPage.NONE); }}>
                     <div className="w-8 h-8 bg-gold/20 rounded flex items-center justify-center border border-gold/40">
                        <span className="text-gold font-serif font-bold">B</span>
                     </div>
                     <span className="text-lg font-serif font-bold text-white">BOHEMIA<span className="text-gold">VAULT</span></span>
                  </div>
                  <p className="text-gray-500 text-sm leading-relaxed">
                     Prémiové tržiště pro sběratele TCG v České republice. 
                     Autenticita, bezpečnost a vášeň pro karty.
                  </p>
               </div>
               
               <div>
                  <h4 className="text-white font-bold mb-6">Navigace</h4>
                  <ul className="space-y-3 text-sm text-gray-400">
                     <li onClick={() => { setView(ViewState.MARKETPLACE); setInfoPage(InfoPage.NONE); }} className="hover:text-gold cursor-pointer transition-colors">Koupit Karty</li>
                     <li onClick={() => { setView(ViewState.SELL); setInfoPage(InfoPage.NONE); }} className="hover:text-gold cursor-pointer transition-colors">Prodat Karty</li>
                     <li onClick={() => { setView(ViewState.COMMUNITY); setInfoPage(InfoPage.NONE); }} className="hover:text-gold cursor-pointer transition-colors">Komunita</li>
                     <li onClick={() => setInfoPage(InfoPage.ABOUT)} className="hover:text-gold cursor-pointer transition-colors">O Nás</li>
                     <li onClick={() => setInfoPage(InfoPage.BLOG)} className="hover:text-gold cursor-pointer transition-colors">Blog</li>
                     <li onClick={() => setInfoPage(InfoPage.CONTACT)} className="hover:text-gold cursor-pointer transition-colors">Kontakt</li>
                  </ul>
               </div>

               <div>
                  <h4 className="text-white font-bold mb-6">Podpora</h4>
                  <ul className="space-y-3 text-sm text-gray-400">
                     <li onClick={() => setInfoPage(InfoPage.CONTACT)} className="hover:text-gold cursor-pointer transition-colors">Doprava a Platba</li>
                     <li onClick={() => setInfoPage(InfoPage.CONTACT)} className="hover:text-gold cursor-pointer transition-colors">Reklamace</li>
                     <li onClick={() => setInfoPage(InfoPage.ABOUT)} className="hover:text-gold cursor-pointer transition-colors">Ověření Pravosti</li>
                     <li onClick={() => setInfoPage(InfoPage.CONTACT)} className="hover:text-gold cursor-pointer transition-colors">FAQ</li>
                  </ul>
               </div>

               <div>
                  <h4 className="text-white font-bold mb-6">Newsletter</h4>
                  <p className="text-xs text-gray-500 mb-4">Získejte přehled o nových drop-ech a tržních trendech.</p>
                  <div className="flex">
                     <input type="email" placeholder="Váš email" className="bg-white/5 border border-white/10 rounded-l-lg px-4 py-2 text-sm text-white focus:border-gold outline-none w-full" />
                     <button className="bg-gold text-black px-4 py-2 rounded-r-lg font-bold hover:bg-yellow-500 transition-colors">
                        <ArrowRight size={16} />
                     </button>
                  </div>
               </div>
            </div>
            
            <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
               <p className="text-xs text-gray-600">© 2024 Bohemia Vault. Všechna práva vyhrazena.</p>
               <div className="flex gap-4">
                  {/* Social Icons Placeholder */}
                  <div className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 cursor-pointer transition-colors"></div>
                  <div className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 cursor-pointer transition-colors"></div>
                  <div className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 cursor-pointer transition-colors"></div>
               </div>
            </div>
         </div>
      </footer>

      {/* Global Components */}
      {selectedCard && (
        <CardModal 
          card={selectedCard} 
          onClose={() => setSelectedCard(null)} 
          onAddToCart={addToCart}
          onToggleWishlist={toggleWishlist}
          isWishlisted={wishlist.includes(selectedCard.id)}
          onSelectCard={setSelectedCard}
          addToast={addToast}
        />
      )}

      {/* Toasts */}
      <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 pointer-events-none">
         {toasts.map(toast => (
           <div key={toast.id} className="bg-black/80 backdrop-blur-md border border-gold/50 text-gold px-6 py-3 rounded-lg shadow-2xl animate-slide-in-right flex items-center gap-3">
              <CheckCircle size={16} />
              <span className="font-bold text-sm">{toast.message}</span>
           </div>
         ))}
      </div>

      {/* Particles */}
      {particles.map(p => (
         <CartParticle 
           key={p.id} 
           start={p.start} 
           end={p.end} 
           img={p.img} 
           onComplete={() => setParticles(prev => prev.filter(i => i.id !== p.id))} 
         />
      ))}

    </div>
  );
};

export default App;