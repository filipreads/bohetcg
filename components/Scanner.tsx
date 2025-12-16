import React, { useState, useRef } from 'react';
import { Camera, Upload, RefreshCw, CheckCircle, AlertCircle, ScanLine, Tag } from 'lucide-react';
import { scanCardImage } from '../services/geminiService';

const Scanner: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [scanStatus, setScanStatus] = useState('Inicializace...');
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImage(URL.createObjectURL(file));
      setLoading(true);
      setResult(null);
      setProgress(5);
      setScanStatus("Inicializace neurálního spojení...");

      // Simulate progress stages
      const statusMessages = [
        "Zvyšování rozlišení obrazu...",
        "Detekce okrajů karty...",
        "Identifikace symbolů sady...",
        "Analýza textu a vzácnosti...",
        "Dotazování databáze trhu...",
        "Dokončování odhadu..."
      ];
      
      let step = 0;
      const intervalId = setInterval(() => {
        step++;
        if (step < statusMessages.length) {
          setScanStatus(statusMessages[step]);
          setProgress(prev => Math.min(prev + 15, 95));
        }
      }, 600);

      try {
        const jsonStr = await scanCardImage(file);
        clearInterval(intervalId);
        setProgress(100);
        setScanStatus("Hotovo");
        
        try {
          const parsed = JSON.parse(jsonStr.replace(/```json|```/g, '').trim());
          setResult(parsed);
        } catch (err) {
          setResult({ error: "Kartu se nepodařilo identifikovat. Zkuste prosím jasnější obrázek." });
        }
      } catch (err) {
         clearInterval(intervalId);
         setResult({ error: "Chyba sítě během skenování." });
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="p-6 bg-white/5 border border-white/10 rounded-xl mb-12 relative overflow-hidden">
      {/* Styles for scan animation */}
      <style>{`
        @keyframes scan-line {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-scan-line {
          animation: scan-line 2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          box-shadow: 0 0 15px #00f3ff, 0 0 5px #00f3ff;
        }
      `}</style>

      <div className="flex flex-col md:flex-row gap-8 items-center">
        <div className="w-full md:w-1/3 flex flex-col gap-4">
          <h3 className="text-xl font-serif text-white flex items-center gap-2">
            <ScanLine className="text-neon-blue" />
            AI Skener karet
          </h3>
          <p className="text-sm text-gray-400">
            Nahrajte fotku karty pro okamžitý odhad stavu a ceny pomocí Gemini Vision.
          </p>
          
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />
          
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            className={`w-full py-3 border rounded transition-all flex items-center justify-center gap-2 ${loading ? 'bg-gray-800 border-gray-700 text-gray-500 cursor-not-allowed' : 'bg-neon-blue/10 border-neon-blue text-neon-blue hover:bg-neon-blue/20'}`}
          >
            {loading ? <RefreshCw className="animate-spin" size={18} /> : <Upload size={18} />}
            {loading ? 'Skenuji...' : 'Nahrát fotku'}
          </button>
        </div>

        <div className="w-full md:w-2/3 flex gap-6 items-start">
          {image && (
            <div className="relative w-32 h-44 flex-shrink-0 rounded-lg overflow-hidden border border-gray-600 bg-black group">
              <img 
                src={image} 
                alt="Uploaded" 
                className={`w-full h-full object-cover transition-all duration-500 ${loading ? 'opacity-40 scale-105' : 'opacity-100 scale-100'}`} 
              />
              {loading && (
                 <div className="absolute inset-0 z-10">
                   <div className="absolute top-0 left-0 w-full h-[2px] bg-neon-blue animate-scan-line"></div>
                   <div className="absolute inset-0 bg-neon-blue/10"></div>
                 </div>
              )}
            </div>
          )}
          
          <div className="flex-grow min-h-[176px] flex flex-col justify-center">
            {loading ? (
              <div className="flex flex-col justify-center h-full gap-4 w-full animate-fade-in">
                <div className="flex items-center justify-between text-neon-blue mb-1">
                   <span className="text-sm font-mono tracking-wider flex items-center gap-2">
                     <span className="w-2 h-2 bg-neon-blue rounded-full animate-ping"></span>
                     {scanStatus}
                   </span>
                   <span className="text-sm font-bold font-mono">{Math.round(progress)}%</span>
                </div>
                <div className="w-full bg-gray-900 rounded-full h-2 overflow-hidden border border-gray-700 relative">
                  <div className="absolute inset-0 bg-gray-800/50"></div>
                  <div 
                    className="bg-neon-blue h-full transition-all duration-300 ease-out shadow-[0_0_10px_#00f3ff] relative z-10"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 font-mono mt-2">
                  Zpracování vizuálních dat pomocí Gemini 2.5 Flash Vision API...
                </p>
              </div>
            ) : (
              <>
                {!result && !image && (
                  <div className="h-full flex items-center justify-center text-gray-600 italic border border-white/5 rounded-lg bg-black/20">
                    Skenování není aktivní. Pro začátek nahrajte kartu.
                  </div>
                )}
                
                {result && !result.error && (
                  <div className="bg-green-900/10 border border-green-500/30 p-4 rounded-lg animate-fade-in">
                    <h4 className="text-lg font-bold text-green-400 mb-2 flex items-center gap-2">
                      <CheckCircle size={18} />
                      Skenování úspěšné
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-gray-500 text-xs uppercase">Název karty</span>
                        <p className="text-white font-medium">{result.name}</p>
                      </div>
                      <div>
                        <span className="text-gray-500 text-xs uppercase">Stav</span>
                        <p className="text-white font-medium">{result.condition}</p>
                      </div>
                      <div className="col-span-2">
                        <span className="text-gray-500 text-xs uppercase">Odhad ceny</span>
                        <p className="text-gold font-bold text-xl">{result.valueRange} CZK</p>
                      </div>

                      <div className="col-span-2 pt-3 border-t border-white/10 mt-1">
                        <span className="text-gray-500 text-xs uppercase block mb-2">AI Navržené štítky</span>
                        <div className="flex flex-wrap gap-2">
                          {result.tags && Array.isArray(result.tags) ? (
                            result.tags.map((tag: string, idx: number) => (
                              <span key={idx} className="px-2 py-1 bg-neon-blue/10 text-neon-blue text-xs rounded border border-neon-blue/20 flex items-center gap-1">
                                <Tag size={10} />
                                {tag}
                              </span>
                            ))
                          ) : (
                            <span className="text-gray-500 text-xs italic">Žádné štítky</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {result && result.error && (
                   <div className="text-red-400 bg-red-900/10 p-4 rounded border border-red-500/30 flex items-start gap-3 animate-fade-in">
                     <AlertCircle size={20} className="mt-0.5 flex-shrink-0" />
                     <div>
                       <h4 className="font-bold mb-1">Skenování selhalo</h4>
                       <p className="text-sm text-red-300">{result.error}</p>
                     </div>
                   </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Scanner;