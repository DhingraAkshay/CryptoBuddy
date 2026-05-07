import React, { useState } from 'react';
import { X, Calculator, Plus, Trash2, Coins } from 'lucide-react';
import { Coin } from '../types';

interface PortfolioModalProps {
    coins: Coin[];
    onClose: () => void;
}

interface PortfolioEntry {
    id: number;
    coinId: string;
    amount: string;
}

const PortfolioModal: React.FC<PortfolioModalProps> = ({ coins, onClose }) => {
    const [entries, setEntries] = useState<PortfolioEntry[]>([
        { id: Date.now(), coinId: coins[0]?.id || '', amount: '' }
    ]);
    const [view, setView] = useState<'input' | 'result'>('input');
    const [finalValue, setFinalValue] = useState<number>(0);

    const addEntry = () => {
        setEntries(prev => [
            ...prev,
            { id: Date.now(), coinId: coins[0]?.id || '', amount: '' }
        ]);
    };

    const removeEntry = (id: number) => {
        setEntries(prev => prev.filter(e => e.id !== id));
    };

    const updateEntry = (id: number, field: 'coinId' | 'amount', value: string) => {
        setEntries(prev => prev.map(e => 
            e.id === id ? { ...e, [field]: value } : e
        ));
    };

    const handleCalculate = () => {
        const total = entries.reduce((acc, entry) => {
            const coin = coins.find(c => c.id === entry.coinId);
            const qty = parseFloat(entry.amount);
            if (coin && !isNaN(qty) && qty > 0) {
                return acc + (coin.current_price * qty);
            }
            return acc;
        }, 0);
        setFinalValue(total);
        setView('result');
    };

    const handleAdjust = () => {
        setView('input');
    };

    const handleNewCalculation = () => {
        setEntries([{ id: Date.now(), coinId: coins[0]?.id || '', amount: '' }]);
        setFinalValue(0);
        setView('input');
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                
                {/* Header */}
                <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900 shrink-0">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        Portfolio Calculator
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full transition-colors">
                        <X className="w-5 h-5 text-slate-400" />
                    </button>
                </div>

                {view === 'input' ? (
                    <>
                        {/* Input Content */}
                        <div className="p-6 overflow-y-auto custom-scrollbar flex-grow space-y-6">
                            {entries.length === 0 && (
                                <div className="text-center text-slate-500 py-4 text-sm">
                                    No coins in portfolio. Add one to get started.
                                </div>
                            )}
                            
                            {entries.map((entry) => {
                                const selectedCoin = coins.find(c => c.id === entry.coinId);
                                return (
                                    <div key={entry.id} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                                        <div className="flex gap-4 items-start">
                                            {/* Symbol Selection */}
                                            <div className="flex-1 min-w-0">
                                                <label className="block text-xs font-medium text-slate-500 mb-1.5 ml-1">Symbol</label>
                                                <div className="relative">
                                                    <select
                                                        value={entry.coinId}
                                                        onChange={(e) => updateEntry(entry.id, 'coinId', e.target.value)}
                                                        className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none appearance-none font-bold text-sm"
                                                    >
                                                        {coins.map(coin => (
                                                            <option key={coin.id} value={coin.id}>
                                                                {coin.symbol.toUpperCase()}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                                {selectedCoin && (
                                                    <div className="text-xs text-green-500 mt-2 font-mono ml-1">
                                                        Price: ${selectedCoin.current_price.toLocaleString()}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Quantity Input */}
                                            <div className="flex-[1.2]">
                                                <label className="block text-xs font-medium text-slate-500 mb-1.5 ml-1">Quantity</label>
                                                <div className="flex items-center gap-3">
                                                    <input
                                                        type="number"
                                                        value={entry.amount}
                                                        onChange={(e) => updateEntry(entry.id, 'amount', e.target.value)}
                                                        placeholder="0.00"
                                                        className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono text-sm"
                                                    />
                                                    <button
                                                        onClick={() => removeEntry(entry.id)}
                                                        className="p-3 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all shrink-0"
                                                        title="Remove coin"
                                                    >
                                                        <Trash2 className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}

                            <button
                                onClick={addEntry}
                                className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 font-medium text-sm transition-colors px-1"
                            >
                                <Plus className="w-4 h-4" />
                                Add another coin
                            </button>
                        </div>

                        {/* Footer */}
                        <div className="p-6 border-t border-slate-800 bg-slate-900/50 shrink-0">
                            <button 
                                onClick={handleCalculate}
                                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 active:scale-[0.98]"
                            >
                                <Calculator className="w-5 h-5" />
                                Calculate Portfolio Value
                            </button>
                        </div>
                    </>
                ) : (
                    <>
                        {/* Result Content */}
                        <div className="p-8 flex-grow flex flex-col">
                            
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 bg-green-500/10 rounded-full border border-green-500/20">
                                    <Coins className="w-6 h-6 text-green-500" />
                                </div>
                                <h3 className="text-xl font-bold text-white">Portfolio Value Calculated</h3>
                            </div>

                            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8 flex-grow flex items-center justify-center text-center shadow-inner mb-6">
                                {finalValue > 0 ? (
                                    <div className="animate-in zoom-in-95 duration-300">
                                        <div className="text-slate-400 font-medium mb-2 text-sm uppercase tracking-wider">Total Estimate</div>
                                        <div className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
                                            ${finalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-slate-500 font-medium animate-in fade-in duration-300">
                                        Please enter at least one valid coin and amount.
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <button 
                                    onClick={handleAdjust}
                                    className="px-4 py-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold transition-colors border border-slate-700"
                                >
                                    Adjust Holdings
                                </button>
                                <button 
                                    onClick={handleNewCalculation}
                                    className="px-4 py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-colors shadow-lg shadow-indigo-600/20"
                                >
                                    New Calculation
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default PortfolioModal;