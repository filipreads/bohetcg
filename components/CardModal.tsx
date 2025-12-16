
import React, { useEffect, useState } from 'react';
import { X, ShoppingCart, Heart, Clock, Tag, ExternalLink, Share2, Twitter, Copy, Check } from 'lucide-react';
import { Card } from '../types';
import { CARDS } from '../services/mockData';
import StatsChart from './StatsChart';

interface CardModalProps {
  card: Card;
  onClose: () => void;
  onAddToCart: (card: Card, rect?: DOMRect) => void;
  onToggleWishlist: (cardId: string) => void;
  isWishlisted: boolean;
  onSelectCard: (card: Card) => void;
  addToast: (message: string) => void;
}

const CardModal: React.FC<CardModalProps> = ({ card, onClose, onAddToCart, onToggleWishlist, isWishlisted, onSelectCard, addToast }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Lock body scroll
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  // Generate rich text optimized for Discord and social platforms
  const getRichShareText = () => {
    return `🔥 **${card.name}** na Bohemia Vault\n\n` +
           `📦 Sada: ${card.set}\n` +
           `💎 Rarita: ${card.rarity}\n` +
           `✨ Stav: ${card.condition}\n` +
           `💰 Cena: ${card.price.toLocaleString('cs-CZ')} Kč\n\n` +
           `👇 Prohlédni si kartu zde:\n` +
           `${window.location.href}`;
  };

  const handleSmartShare = async () => {
    const text = getRichShareText();
    const shareData = {
      title: `Bohemia TCG Vault - ${card.name}`,
      text: text,
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        // User cancelled share or failed
      }
    } else {
      // Fallback for Desktop - Optimized for Discord copy-paste
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        addToast("Zkopírováno! Připraveno pro Discord.");
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        addToast("Nepodařilo se zkopírovat odkaz.");
      }
    }
  };

  const handleTwitterShare = () => {
    const text = encodeURIComponent(`Check out ${card.name} (${card.condition}) on Bohemia Vault! 💎\n\nPrice: ${card.price.toLocaleString('cs-CZ')} CZK\n\n#TCG #BohemiaVault #${card.game} #Collector`);
    const url = encodeURIComponent(window.location.href);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
  };

  // Find similar cards based on Set or Tags, excluding current card
  const similarCards = CARDS.filter(c => 
    c.id !== card.id && 
    (c.set === card.set || c.tags.some(tag => card.tags.includes(tag)))
  ).slice(0, 3);

  // Mock platforms for the "Recently Sold" section
  const platforms = ['CardMarket', 'eBay', 'Soukromý prodej', 'BohemiaVault Aukce'];
  const getRandomPlatform = (index: number) => platforms[index % platforms.length];

  // Reverse stats to show newest first for the list
  const recentTransactions = [...card.stats].reverse();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in" onClick={onClose}>
      <div className="relative w-full max-w-5xl bg-deep-purple-light border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]" onClick={e => e.stopPropagation()}>
        
        {/* Header Controls (Share & Close) */}
        <div className="absolute top-4 right-4 z-10 flex gap-2">
           {/* Twitter Share */}
           <button 
            onClick={handleTwitterShare}
            className="p-2 text-gray-400 hover:text-[#1DA1F2] bg-black/50 rounded-full border border-white/10 hover:border-[#1DA1F2]/50 transition-colors"
            title="Sdílet na X (Twitter)"
          >
            <Twitter size={18} />
          </button>

          {/* Smart Share / Copy */}
          <button 
            onClick={handleSmartShare}
            className={`p-2 rounded-full border transition-all duration-300 ${copied ? 'bg-green-900/50 border-green-500 text-green-400' : 'bg-black/50 border-white/10 text-gray-400 hover:text-gold hover:border-gold/50'}`}
            title={navigator.share ? "Sdílet" : "Zkopírovat pro Discord"}
          >
            {copied ? <Check size={18} /> : (navigator.share ? <Share2 size={18} /> : <Copy size={18} />)}
          </button>

          <div className="w-px h-8 bg-white/10 mx-1"></div>

          <button 
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white bg-black/50 rounded-full border border-white/10 hover:border-white/50 transition-colors"
            title="Zavřít"
          >
            <X size={18} />
          </button>
        </div>

        {/* Image Section */}
        <div className="w-full md:w-5/12 p-8 bg-gradient-to-br from-black to-gray-900 flex items-center justify-center relative border-r border-white/5">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20"></div>
            <img 
              src={card.image} 
              alt={card.name} 
              className="max-h-[60vh] object-contain shadow-[0_0_40px_rgba(212,175,55,0.2)] rounded-xl transform hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute bottom-6 left-6 bg-black/80 px-4 py-1.5 rounded-lg text-gold text-sm font-bold border border-gold/30 backdrop-blur-md shadow-lg">
              {card.condition}
            </div>
        </div>

        {/* Details Section */}
        <div className="w-full md:w-7/12 p-8 overflow-y-auto scrollbar-hide">
          <div className="mb-2 text-neon-blue text-xs uppercase tracking-[0.2em] font-bold">{card.set} • {card.rarity}</div>
          <h2 className="text-4xl font-serif text-white mb-2 leading-tight">{card.name}</h2>
          <div className="text-3xl text-gold font-bold mb-6 font-mono">{card.price.toLocaleString('cs-CZ')} Kč</div>
          
          <p className="text-gray-300 mb-6 leading-relaxed text-lg font-light">
            {card.description}
          </p>

          <div className="flex gap-2 mb-8 flex-wrap">
            {card.tags.map(tag => (
              <span key={tag} className="px-3 py-1 bg-white/5 text-xs text-gray-300 rounded-full border border-white/10 flex items-center gap-1 hover:border-gold/30 transition-colors cursor-default">
                <Tag size={12} /> {tag}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <button 
              onClick={(e) => onAddToCart(card, e.currentTarget.getBoundingClientRect())}
              className="flex items-center justify-center gap-2 bg-gold hover:bg-yellow-500 text-black font-bold py-4 px-6 rounded-xl transition-all hover:shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:-translate-y-1"
            >
              <ShoppingCart size={20} />
              Do košíku
            </button>
            <button 
              onClick={() => onToggleWishlist(card.id)}
              className={`flex items-center justify-center gap-2 border font-bold py-4 px-6 rounded-xl transition-all hover:-translate-y-1 ${isWishlisted ? 'bg-red-900/20 border-red-500 text-red-500' : 'border-white/20 text-gray-300 hover:bg-white/5 hover:border-white/40'}`}
            >
              <Heart size={20} fill={isWishlisted ? "currentColor" : "none"} />
              {isWishlisted ? 'Sledováno' : 'Sledovat'}
            </button>
          </div>

          <div className="mb-8">
            <StatsChart data={card.stats} />
          </div>

          {/* Recently Sold Section */}
          <div className="mb-8">
            <h3 className="text-gold font-serif mb-4 text-sm uppercase tracking-widest flex items-center gap-2">
              <Clock size={16} /> Nedávno prodáno
            </h3>
            <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-400 bg-black/40 uppercase">
                  <tr>
                    <th className="px-4 py-3 font-medium">Datum</th>
                    <th className="px-4 py-3 font-medium">Platforma</th>
                    <th className="px-4 py-3 text-right font-medium">Cena</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {recentTransactions.slice(0, 4).map((stat, idx) => (
                    <tr key={idx} className="hover:bg-white/5 transition-colors">
                      <td className="px-4 py-3 text-gray-300">{stat.date}</td>
                      <td className="px-4 py-3 text-gray-400">{getRandomPlatform(idx)}</td>
                      <td className="px-4 py-3 text-right font-mono text-gold">{stat.price.toLocaleString()} Kč</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Similar Cards */}
          {similarCards.length > 0 && (
            <div>
               <h3 className="text-gold font-serif mb-4 text-sm uppercase tracking-widest flex items-center gap-2">
                 <ExternalLink size={16} /> Mohlo by se vám líbit
               </h3>
               <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                 {similarCards.map(sCard => (
                   <div 
                    key={sCard.id}
                    onClick={() => onSelectCard(sCard)}
                    className="group bg-black/40 border border-white/10 rounded-xl overflow-hidden cursor-pointer hover:border-gold/50 transition-all hover:shadow-lg"
                   >
                     <div className="h-32 overflow-hidden relative">
                       <img src={sCard.image} alt={sCard.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                       <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors"></div>
                     </div>
                     <div className="p-3">
                       <h4 className="text-white font-bold text-xs truncate mb-1">{sCard.name}</h4>
                       <div className="flex justify-between items-center">
                         <span className="text-gold text-sm font-bold">{sCard.price.toLocaleString()} Kč</span>
                         <span className="text-[10px] text-gray-500 bg-white/10 px-1.5 py-0.5 rounded">{sCard.condition}</span>
                       </div>
                     </div>
                   </div>
                 ))}
               </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default CardModal;
