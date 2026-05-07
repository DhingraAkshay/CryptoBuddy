import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, Loader2, Minimize2, Maximize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { streamChatResponse, ChatMessage, checkAIConnection } from '../services/geminiService';
import { Coin } from '../types';

interface ChatBotProps {
    coins: Coin[];
}

const ChatBot: React.FC<ChatBotProps> = ({ coins }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const [isAIConnected, setIsAIConnected] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([
        { role: 'assistant', content: "Hi! I'm CryptoBuddy. 🚀 Ask me about any coin's current price (e.g., 'Price of BTC' or 'How is ETH?') and I'll pull the real data for you even without an AI key!" }
    ]);

    useEffect(() => {
        const verify = () => {
            const connected = checkAIConnection();
            setIsAIConnected(connected);
            
            // If not connected and we're local, log a helpful tip to the console
            if (!connected && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
                console.info("%c CryptoBuddy Local Dev Tip: %c If you've added your key to .env but it's not showing up, make sure it's named VITE_GEMINI_API_KEY=your_key", "color: #6366f1; font-weight: bold; padding: 2px 4px; background: #1e1b4b; border-radius: 4px;", "color: inherit;");
            }
        };
        verify();
        window.addEventListener('focus', verify);
        return () => window.removeEventListener('focus', verify);
    }, []);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleLocalQuery = (query: string): string | null => {
        const lowerQuery = query.toLowerCase();
        
        // Find matching coin
        const foundCoin = coins.find(c => 
            lowerQuery.includes(c.name.toLowerCase()) || 
            lowerQuery.includes(c.symbol.toLowerCase())
        );

        if (foundCoin) {
            const priceChange = foundCoin.price_change_percentage_24h;
            const trend = priceChange > 0 ? "📈 increasing" : "📉 decreasing";
            
            return `**${foundCoin.name} (${foundCoin.symbol.toUpperCase()})** is currently trading at **$${foundCoin.current_price.toLocaleString()}**. 
            
In the last 24 hours, it has been ${trend} by **${Math.abs(priceChange).toFixed(2)}%**. 
            
Current Market Cap: $${(foundCoin.market_cap / 1e9).toFixed(2)}B. 
            
*I'm pulling this data directly from our market feed.*`;
        }

        // --- Conversational Fallbacks for Local Mode ---
        if (lowerQuery.match(/^(hi|hello|hey|greetings|hola)/)) {
            return "Hello! I'm your CryptoBuddy assistant. How can I help you check the markets today? You can ask me about prices of specific coins or just say 'top coins'!";
        }

        if (lowerQuery.includes("how are you")) {
            return "I'm doing great, thanks for asking! Just busy tracking the latest crypto price swings. 🚀 How are you doing?";
        }

        if (lowerQuery.includes("who are you") || lowerQuery.includes("your name")) {
            return "I am **CryptoBuddy**, your personal crypto market companion. I can help you with real-time data, technical analysis, and portfolio management.";
        }

        if (lowerQuery.includes("help") || lowerQuery.includes("what can you do")) {
            return "I can help you with:\n\n1. **Real-time Prices**: Ask 'Price of Bitcoin' or 'How is ETH?'.\n2. **Market Overview**: Ask for 'top coins' or 'market status'.\n3. **Portfolio Help**: I can guide you on using the Portfolio tools here.\n\n*Pro tip: Connect a Gemini API key in settings for advanced AI analysis!*";
        }

        if (lowerQuery.includes("thank")) {
            return "You're very welcome! Let me know if you need anything else. Happy trading! 🚀";
        }

        if (lowerQuery.includes("top") || lowerQuery.includes("market") || lowerQuery.includes("list")) {
            const top3 = coins.slice(0, 3).map(c => `- **${c.name}**: $${c.current_price.toLocaleString()}`).join('\n');
            return `Current top market leaders:\n${top3}\n\nWould you like more details on any of these?`;
        }

        return null;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage: ChatMessage = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        // Check for local data query first if AI is off or if user asks for specific data
        const localResponse = handleLocalQuery(input);
        
        if (!isAIConnected && localResponse) {
            await new Promise(resolve => setTimeout(resolve, 600)); // Simulate thinking
            setMessages(prev => [...prev, { role: 'assistant', content: localResponse }]);
            setIsLoading(false);
            return;
        }

        // --- RAG: Retrieval Step ---
        // Find coins mentioned in the conversation to provide as context to AI
        const mentionedCoins = coins.filter(c => 
            input.toLowerCase().includes(c.name.toLowerCase()) || 
            input.toLowerCase().includes(c.symbol.toLowerCase()) ||
            messages.some(m => m.content.toLowerCase().includes(c.name.toLowerCase()))
        );

        let context = "";
        if (mentionedCoins.length > 0) {
            context = "Current Data for mentioned coins:\n" + mentionedCoins.map(c => 
                `- ${c.name} (${c.symbol.toUpperCase()}): Price $${c.current_price.toLocaleString()}, 24h Change ${c.price_change_percentage_24h.toFixed(2)}%, Volume $${c.total_volume.toLocaleString()}`
            ).join("\n");
        } else {
            // General market context if no specific coin mentioned
            const top5 = coins.slice(0, 5).map(c => `${c.name}: $${c.current_price}`).join(", ");
            context = `Global Market Context: Top coins are ${top5}.`;
        }

        let assistantContent = '';
        const assistantMessage: ChatMessage = { role: 'assistant', content: '' };
        
        // Add an empty assistant message first for streaming
        setMessages(prev => [...prev, assistantMessage]);

        try {
            await streamChatResponse([...messages, userMessage], (chunk) => {
                assistantContent += chunk;
                setMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1] = { 
                        role: 'assistant', 
                        content: assistantContent 
                    };
                    return newMessages;
                });
            }, context);
        } catch (error) {
            console.error("Chat failed:", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            {/* Floating Toggle Button */}
            <AnimatePresence>
                {!isOpen && (
                    <motion.button
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        onClick={() => setIsOpen(true)}
                        className="fixed bottom-6 right-6 z-50 bg-indigo-600 text-white p-4 rounded-full shadow-2xl shadow-indigo-600/40 hover:bg-indigo-700 transition-all active:scale-90"
                    >
                        <MessageSquare className="w-6 h-6" />
                    </motion.button>
                )}
            </AnimatePresence>

            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 100, scale: 0.95 }}
                        animate={{ 
                            opacity: 1, 
                            y: 0, 
                            scale: 1,
                            height: isMinimized ? '80px' : '600px'
                        }}
                        exit={{ opacity: 0, y: 100, scale: 0.95 }}
                        className="fixed bottom-6 right-6 z-50 w-[380px] bg-slate-900 border border-slate-800 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col backdrop-blur-xl"
                    >
                        {/* Header */}
                        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
                            <div className="flex items-center gap-3">
                                <div className="bg-indigo-600/20 p-2 rounded-xl">
                                    <Bot className="w-5 h-5 text-indigo-400" />
                                </div>
                                <div>
                                    <div className="text-sm font-black text-white">CryptoBuddy AI</div>
                                    <div className="flex items-center gap-1.5 leading-none mt-0.5">
                                        <div className={`w-1 h-1 rounded-full animate-pulse ${isAIConnected ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-amber-500'}`} />
                                        <span className={`text-[10px] font-bold uppercase tracking-widest ${isAIConnected ? 'text-indigo-400' : 'text-amber-500/80'}`}>
                                            {isAIConnected ? 'AI Neural Sync' : 'Local Logic Mode'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-1">
                                <button 
                                    onClick={() => setIsMinimized(!isMinimized)}
                                    className="p-2 hover:bg-slate-800 rounded-lg text-slate-500 transition-colors"
                                >
                                    {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
                                </button>
                                <button 
                                    onClick={() => setIsOpen(false)}
                                    className="p-2 hover:bg-slate-800 rounded-lg text-slate-500 transition-colors"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Messages Area */}
                        {!isMinimized && (
                            <div className="flex-1 overflow-y-auto p-5 space-y-6 custom-scrollbar">
                                {messages.map((msg, idx) => (
                                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                            <div className={`shrink-0 w-8 h-8 rounded-xl flex items-center justify-center border ${msg.role === 'user' ? 'bg-slate-800 border-slate-700' : 'bg-indigo-600/10 border-indigo-500/20'}`}>
                                                {msg.role === 'user' ? <User className="w-4 h-4 text-slate-400" /> : <Bot className="w-4 h-4 text-indigo-400" />}
                                            </div>
                                            <div className={`p-4 rounded-2xl text-sm leading-relaxed ${msg.role === 'user' ? 'bg-indigo-600 text-white font-medium rounded-tr-none' : 'bg-slate-800/50 text-slate-300 font-medium rounded-tl-none border border-slate-700/50'}`}>
                                                {msg.content ? (
                                                    <div className="prose prose-invert prose-xs max-w-none prose-p:my-0">
                                                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                                                    </div>
                                                ) : (
                                                    <div className="flex gap-1 py-1">
                                                        <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                                        <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                                        <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                <div ref={messagesEndRef} />
                            </div>
                        )}

                        {/* Input Area */}
                        {!isMinimized && (
                            <form onSubmit={handleSubmit} className="p-4 border-t border-slate-800 bg-slate-900/80">
                                <div className="relative">
                                    <input
                                        type="text"
                                        placeholder="Ask about markets, trends..."
                                        className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-4 pr-12 py-3.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/50 focus:border-indigo-600 transition-all"
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        disabled={isLoading}
                                    />
                                    <button
                                        type="submit"
                                        disabled={isLoading || !input.trim()}
                                        className="absolute right-2 top-1.2 p-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:grayscale"
                                    >
                                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                                    </button>
                                </div>
                                <div className="text-[9px] text-center mt-3 text-slate-600 uppercase font-black tracking-widest">
                                    AI predictions carry risk. Check insights tab.
                                </div>
                            </form>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default ChatBot;
