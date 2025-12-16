import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Card } from "../types";

// Helper to convert file to base64
export const fileToGenerativePart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data url prefix if present (e.g. "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1]; 
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzeCardMarket = async (card: Card): Promise<string> => {
  if (!process.env.API_KEY) {
    return "API klíč není nakonfigurován. Nelze analyzovat trh.";
  }
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Jste expert na trh s TCG (Trading Card Game) kartami v České republice.
    Analyzujte následující kartu na základě jejích historických cenových dat (v CZK).
    
    Karta: ${card.name} (${card.set})
    Stav: ${card.condition}
    Aktuální cena: ${card.price} CZK
    Historická data: ${JSON.stringify(card.stats)}
    
    Poskytněte krátkou, profesionální analýzu (max 3 věty) v češtině.
    Je to KOUPIT (BUY), DRŽET (HOLD), nebo PRODAT (SELL)? Zmiňte trendy.
    Formátujte odpověď jako: **VERDIKT**: [Vysvětlení]
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Analýza nedostupná.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "Momentálně nelze vygenerovat analýzu trhu.";
  }
};

export const scanCardImage = async (imageFile: File): Promise<string> => {
  if (!process.env.API_KEY) {
    return "Chybí API klíč.";
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const base64Data = await fileToGenerativePart(imageFile);

  const prompt = `
    Identifikujte tuto TCG kartu.
    1. Název karty.
    2. Odhadovaný stav na základě vizuální kontroly (NM, LP, MP, HP).
    3. Hrubý odhad cenového rozpětí v CZK (českých korunách).
    4. Vygenerujte 3-5 relevantních štítků popisujících kartu (např. jméno sady, typ, rarita, Holo, Vintage atd.).
    
    Vraťte odpověď POUZE jako validní JSON objekt s klíči: name, condition, valueRange, tags (pole řetězců).
    Nepřidávejte markdown formátování jako \`\`\`json.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: imageFile.type,
              data: base64Data
            }
          },
          { text: prompt }
        ]
      }
    });

    return response.text || "{}";
  } catch (error) {
    console.error("Gemini Vision Error:", error);
    return JSON.stringify({ error: "Nepodařilo se naskenovat kartu" });
  }
};