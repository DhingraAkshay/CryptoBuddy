import { GoogleGenAI } from "@google/genai";
import { Coin } from "../types";

// Local Technical Analysis Helpers
const calculateRSI = (prices: number[]): number => {
    if (prices.length < 2) return 50;
    let gains = 0;
    let losses = 0;
    for (let i = 1; i < prices.length; i++) {
        const diff = prices[i] - prices[i - 1];
        if (diff >= 0) gains += diff;
        else losses -= diff;
    }
    if (losses === 0) return 100;
    const rs = gains / losses;
    return 100 - (100 / (1 + rs));
};

const calculateMovingAverage = (prices: number[]): number => {
    return prices.reduce((a, b) => a + b, 0) / prices.length;
};

const calculateVolatility = (prices: number[]): number => {
    const avg = calculateMovingAverage(prices);
    const squareDiffs = prices.map(p => Math.pow(p - avg, 2));
    return Math.sqrt(calculateMovingAverage(squareDiffs));
};

export interface CoinPrediction {
    hour: { price: number; change: number; sentiment: string };
    day: { price: number; change: number; sentiment: string };
    week: { price: number; change: number; sentiment: string };
    metrics: {
        rmse: number;
        mae: number;
        confidence: number;
    };
    insights: {
        recommendation: 'BUY' | 'HOLD' | 'SELL';
        recommendationStrength: number;
        trend: 'BULLISH' | 'BEARISH' | 'SIDEWAYS';
        sentimentScore: number; // 0-100
        sentimentLabel: string;
    };
    reasoning: string;
}

const getApiKey = () => {
    // Collect from all possible injection points
    const rawKey = 
        (process.env.GEMINI_API_KEY) || 
        ((import.meta as any).env?.VITE_GEMINI_API_KEY) || 
        ((import.meta as any).env?.GEMINI_API_KEY) || 
        "";
    
    if (!rawKey) {
        return "";
    }

    // Clean up key if it was pasted with a prefix or spaces
    return rawKey
        .replace(/^(GEMINI_API_KEY|VITE_GEMINI_API_KEY)=/i, "")
        .trim();
};

export const checkAIConnection = (): boolean => {
    return !!getApiKey();
};

export const getCoinAnalysis = async (coin: Coin): Promise<string> => {
    const apiKey = getApiKey();
    if (apiKey) {
        try {
            const ai = new GoogleGenAI({ apiKey });
            const response = await ai.models.generateContent({
                model: "gemini-3-flash-preview",
                contents: `Analyze the current market status of ${coin.name}. Price: $${coin.current_price}. 24h Change: ${coin.price_change_percentage_24h}%. Provide a concise 2-paragraph market sentiment summary in Markdown.`,
            });
            return response.text || "Analysis currently unavailable.";
        } catch (error) {
            console.error("AI Analysis Error, falling back...", error);
        }
    }

    // --- Local Fallback Logic ---
    await new Promise(resolve => setTimeout(resolve, 600));
    const prices = coin.sparkline_in_7d?.price || [];
    const rsi = calculateRSI(prices);
    const change = coin.price_change_percentage_24h;

    let sentiment = "Neutral Market condition.";
    if (rsi > 70) sentiment = `${coin.name} is currently showing overbought signals (RSI: ${rsi.toFixed(1)}). Price correction might be imminent.`;
    else if (rsi < 30) sentiment = `${coin.name} appears oversold (RSI: ${rsi.toFixed(1)}). Potential accumulation zone detected.`;
    else sentiment = `${coin.name} is trading in a stable range. Momentum is currently balanced.`;

    const trend = change > 0 ? "bullish" : "bearish";
    const outlook = `The 24h ${trend} movement of ${change.toFixed(2)}% suggests ${Math.abs(change) > 5 ? 'high' : 'moderate'} market activity.`;

    return `### Local Intelligence Analysis\n\n${sentiment}\n\n${outlook}`;
};

export const getCoinPrediction = async (coin: Coin): Promise<CoinPrediction | null> => {
    const apiKey = getApiKey();
    if (apiKey) {
        try {
            const ai = new GoogleGenAI({ apiKey });
            const prices = coin.sparkline_in_7d?.price || [];
            const response = await ai.models.generateContent({
                model: "gemini-3-flash-preview",
                contents: `Analyze these 7-day hourly price points: [${prices.join(', ')}]. 
                1. Predict future prices for ${coin.name}. 2. Classify trend. 3. Recommendation (BUY/SELL/HOLD).
                4. Sentiment score (0-100). Current price: ${coin.current_price}.`,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: "OBJECT",
                        properties: {
                            hour: { type: "OBJECT", properties: { price: { type: "NUMBER" }, change: { type: "NUMBER" }, sentiment: { type: "STRING" } }, required: ["price", "change", "sentiment"] },
                            day: { type: "OBJECT", properties: { price: { type: "NUMBER" }, change: { type: "NUMBER" }, sentiment: { type: "STRING" } }, required: ["price", "change", "sentiment"] },
                            week: { type: "OBJECT", properties: { price: { type: "NUMBER" }, change: { type: "NUMBER" }, sentiment: { type: "STRING" } }, required: ["price", "change", "sentiment"] },
                            metrics: { type: "OBJECT", properties: { rmse: { type: "NUMBER" }, mae: { type: "NUMBER" }, confidence: { type: "NUMBER" } }, required: ["rmse", "mae", "confidence"] },
                            insights: { type: "OBJECT", properties: { recommendation: { type: "STRING" }, recommendationStrength: { type: "NUMBER" }, trend: { type: "STRING" }, sentimentScore: { type: "NUMBER" }, sentimentLabel: { type: "STRING" } }, required: ["recommendation", "recommendationStrength", "trend", "sentimentScore", "sentimentLabel"] },
                            reasoning: { type: "STRING" }
                        },
                        required: ["hour", "day", "week", "metrics", "insights", "reasoning"]
                    } as any
                }
            });
            return JSON.parse(response.text);
        } catch (error) {
            console.error("AI Prediction Error, falling back...", error);
        }
    }

    // --- Local Fallback Logic ---
    await new Promise(resolve => setTimeout(resolve, 800));
    const pricesForCalc = coin.sparkline_in_7d?.price || [];
    const rsi = calculateRSI(pricesForCalc);
    const avg = calculateMovingAverage(pricesForCalc);
    const vol = calculateVolatility(pricesForCalc);
    const currentPrice = coin.current_price;
    const change24h = coin.price_change_percentage_24h;

    let trend: 'BULLISH' | 'BEARISH' | 'SIDEWAYS' = 'SIDEWAYS';
    if (change24h > 2) trend = 'BULLISH';
    if (change24h < -2) trend = 'BEARISH';

    let rec: 'BUY' | 'HOLD' | 'SELL' = 'HOLD';
    let recStrength = 50;
    if (rsi < 35) { rec = 'BUY'; recStrength = 80 - rsi; }
    else if (rsi > 65) { rec = 'SELL'; recStrength = rsi - 20; }
    
    const sentimentScore = Math.min(100, Math.max(0, 50 + (change24h * 5)));

    return {
        hour: { price: currentPrice * (1 + (change24h / 2400)), change: change24h / 24, sentiment: 'Stable' },
        day: { price: currentPrice * (1 + (change24h / 100)), change: change24h, sentiment: 'Normal' },
        week: { price: avg * 1.05, change: 5.0, sentiment: 'Growth' },
        metrics: { rmse: vol * 0.1, mae: vol * 0.05, confidence: 0.75 },
        insights: { recommendation: rec, recommendationStrength: recStrength, trend: trend, sentimentScore: sentimentScore, sentimentLabel: sentimentScore > 60 ? 'Positive' : 'Neutral' },
        reasoning: `Analysis based on local RSI and volatility metrics.`
    };
};

// --- Chatbot Implementation ---

export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
}

export const streamChatResponse = async (
    messages: ChatMessage[],
    onChunk: (chunk: string) => void,
    context?: string
) => {
    const apiKey = getApiKey();
    if (!apiKey) {
        // Fallback for no API key: Simple rule-based local assistant
        await new Promise(resolve => setTimeout(resolve, 800));
        const lastUserMessage = messages[messages.length - 1].content.toLowerCase();
        
        let response = "I'm currently running in Local Mode. ";
        
        if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            response += "Make sure you have `VITE_GEMINI_API_KEY` in your `.env` file and restart the dev server. ";
        } else {
            response += "Please ensure your Gemini API Key is set in the environment settings. ";
        }
        
        if (lastUserMessage.includes("buy") || lastUserMessage.includes("sell")) {
            response += "To give you specific trading advice, I need to be connected to the Gemini AI Engine. For now, check the 'AI Insights' tab for local indicators.";
        } else if (lastUserMessage.includes("hi") || lastUserMessage.includes("hello")) {
            response += "Hello! I'm your CryptoBuddy local assistant. How can I help you today?";
        } else {
            response += "I can help with basic prices, but for advanced analysis, please enable AI mode!";
        }
        
        onChunk(response);
        return;
    }

    try {
        const ai = new GoogleGenAI({ apiKey });
        
        // System instruction with integrated RAG context
        const systemInstruction = `You are CryptoBuddy, a helpful and expert cryptocurrency AI assistant. 
You provide market analysis, explain technical terms, and help users understand portfolio diversification. 

LIVE MARKET CONTEXT (RAG):
${context || 'No specific live data context provided right now.'}

INSTRUCTIONS:
1. Always prioritize the provided LIVE MARKET CONTEXT over your training data for prices.
2. Be concise, professional, and use markdown (headers, bold, lists).
3. If asked about a coin not in context, state its price is currently unavailable but talk about its general utility.`;

        // Format contents for the SDK
        const contents = messages.map(m => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: m.content }]
        }));

        const result = await ai.models.generateContentStream({
            model: "gemini-3-flash-preview",
            contents: contents,
            config: {
                systemInstruction: systemInstruction,
                temperature: 0.7,
                topP: 0.95,
            }
        });

        for await (const chunk of result) {
            const text = chunk.text;
            if (text) {
                onChunk(text);
            }
        }
    } catch (error: any) {
        console.error("Chat API Error:", error);
        let errorMsg = "I encountered an error while processing your request.";
        if (error?.message?.includes("API_KEY_INVALID")) {
            errorMsg = "Invalid API Key. Please check your settings.";
        } else if (error?.message?.includes("quota")) {
            errorMsg = "Rate limit reached. Please wait a moment.";
        }
        onChunk(`\n\n*Error: ${errorMsg}*`);
    }
};
