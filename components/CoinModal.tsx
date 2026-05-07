import React, { useEffect, useState } from 'react';
import { Coin } from '../types';
import { X, Sparkles, TrendingUp, DollarSign, Activity, Loader2, BrainCircuit, Target, ShieldCheck, Info, Gauge, Zap, TrendingDown, Minus } from 'lucide-react';
import { getCoinAnalysis, getCoinPrediction, CoinPrediction } from '../services/geminiService';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import ReactMarkdown from 'react-markdown';

interface CoinModalProps {
    coin: Coin;
    onClose: () => void;
}

const CoinModal: React.FC<CoinModalProps> = ({ coin, onClose }) => {
    const [analysis, setAnalysis] = useState<string | null>(null);
    const [prediction, setPrediction] = useState<CoinPrediction | null>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'info' | 'forecast'>('info');

    useEffect(() => {
        let isMounted = true;
        const fetchData = async () => {
            setLoading(true);
            const [analysisRes, predictionRes] = await Promise.all([
                getCoinAnalysis(coin),
                getCoinPrediction(coin)
            ]);
            
            if (isMounted) {
                setAnalysis(analysisRes);
                setPrediction(predictionRes);
                setLoading(false);
            }
        };
        fetchData();
        return () => { isMounted = false; };
    }, [coin]);

    const chartData = coin.sparkline_in_7d?.price.map((price, i) => ({
        day: i,
        price
    })) || [];

    const change24h = coin.price_change_percentage_24h ?? 0;
    const isPositive = change24h >= 0;

    const getRecommendationStyle = (rec: string) => {
        if (rec === 'BUY') return {
            classes: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10 shadow-[0_0_20px_rgba(16,185,129,0.15)]',
            glow: 'rgba(16,185,129,0.5)'
        };
        if (rec === 'SELL') return {
            classes: 'text-rose-400 border-rose-500/30 bg-rose-500/10 shadow-[0_0_20px_rgba(244,63,94,0.15)]',
            glow: 'rgba(244,63,94,0.5)'
        };
        return {
            classes: 'text-amber-400 border-amber-500/30 bg-amber-500/10 shadow-[0_0_20px_rgba(245,158,11,0.15)]',
            glow: 'rgba(245,158,11,0.5)'
        };
    };

    const getTrendStyle = (trend: string) => {
        if (trend === 'BULLISH') return {
            classes: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
            icon: <TrendingUp className="w-6 h-6" />,
            glow: 'shadow-[0_0_15px_rgba(16,185,129,0.2)]'
        };
        if (trend === 'BEARISH') return {
            classes: 'bg-rose-500/10 border-rose-500/20 text-rose-400',
            icon: <TrendingDown className="w-6 h-6" />,
            glow: 'shadow-[0_0_15px_rgba(244,63,94,0.2)]'
        };
        return {
            classes: 'bg-slate-800/50 border-slate-700/50 text-slate-400',
            icon: <Minus className="w-6 h-6" />,
            glow: 'shadow-none'
        };
    };

    const recStyle = prediction ? getRecommendationStyle(prediction.insights.recommendation) : null;
    const trendStyle = prediction ? getTrendStyle(prediction.insights.trend) : null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <div className="bg-slate-900 border border-slate-700/50 w-full max-w-4xl rounded-[2rem] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
                
                {/* Header */}
                <div className="p-6 md:p-8 border-b border-slate-800 flex justify-between items-center bg-slate-900/80 sticky top-0 z-10">
                    <div className="flex items-center gap-5">
                        <div className="relative">
                            <img src={coin.image} alt={coin.name} className="w-14 h-14 rounded-full bg-slate-800 p-1" />
                            <div className="absolute -bottom-1 -right-1 bg-indigo-600 rounded-full p-1 border-2 border-slate-900">
                                <BrainCircuit className="w-3 h-3 text-white" />
                            </div>
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
                                    {coin.name}
                                </h2>
                                <span className="text-slate-500 font-bold text-xl uppercase">{coin.symbol}</span>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs font-bold text-slate-400 bg-slate-800 px-2 py-0.5 rounded uppercase tracking-wider">Rank #{coin.market_cap_rank}</span>
                                <span className={`text-xs font-bold px-2 py-0.5 rounded ${isPositive ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                                    {isPositive ? '▲' : '▼'} {Math.abs(change24h).toFixed(2)}%
                                </span>
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-slate-800 rounded-2xl transition-all group active:scale-90">
                        <X className="w-6 h-6 text-slate-500 group-hover:text-white" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    {/* Internal Navigation */}
                    <div className="flex px-8 border-b border-slate-800 bg-slate-900/50">
                        <button 
                            onClick={() => setActiveTab('info')}
                            className={`py-4 px-6 text-sm font-bold transition-all border-b-2 ${activeTab === 'info' ? 'border-indigo-500 text-white' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
                        >
                            Market Overview
                        </button>
                        <button 
                            onClick={() => setActiveTab('forecast')}
                            className={`py-4 px-6 text-sm font-bold transition-all border-b-2 flex items-center gap-2 ${activeTab === 'forecast' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
                        >
                            <BrainCircuit className="w-4 h-4" />
                            AI Insights
                        </button>
                    </div>

                    <div className="p-6 md:p-8 space-y-10">
                        {activeTab === 'info' ? (
                            <>
                                {/* Stats Grid */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {[
                                        { label: 'Current Price', value: `$${(coin.current_price ?? 0).toLocaleString()}`, icon: DollarSign },
                                        { label: 'Market Cap', value: `$${((coin.market_cap || 0) / 1e9).toFixed(2)}B`, icon: Activity },
                                        { label: '24h Volume', value: `$${((coin.total_volume || 0) / 1e6).toFixed(2)}M`, icon: TrendingUp },
                                        { label: 'All Time High', value: `$${(coin.ath ?? 0).toLocaleString()}`, icon: Target },
                                    ].map((stat, i) => (
                                        <div key={i} className="bg-slate-800/30 p-5 rounded-3xl border border-slate-800/50">
                                            <div className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-2 flex items-center gap-1.5">
                                                <stat.icon className="w-3 h-3"/> {stat.label}
                                            </div>
                                            <div className="text-xl font-black text-white">{stat.value}</div>
                                        </div>
                                    ))}
                                </div>

                                {/* Main Chart */}
                                <div className="bg-slate-800/20 rounded-[2.5rem] p-8 border border-slate-800/50 relative overflow-hidden">
                                    <div className="flex items-center justify-between mb-8">
                                        <h3 className="text-slate-400 text-xs font-bold uppercase tracking-[0.2em]">7-Day Performance</h3>
                                    </div>
                                    <div className="h-64 w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={chartData}>
                                                <XAxis dataKey="day" hide />
                                                <YAxis domain={['auto', 'auto']} hide />
                                                <Tooltip 
                                                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '16px', padding: '12px' }}
                                                    itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                                                    formatter={(value: number) => [`$${value.toLocaleString()}`, 'Price']}
                                                    labelFormatter={() => ''}
                                                />
                                                <Line type="step" dataKey="price" stroke="#6366f1" strokeWidth={4} dot={false} activeDot={{ r: 8, fill: '#fff', stroke: '#6366f1', strokeWidth: 4 }} />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                {/* Analysis */}
                                <div className="bg-gradient-to-br from-indigo-600/10 to-transparent border border-indigo-500/20 rounded-[2.5rem] p-8">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="p-2 bg-indigo-500/20 rounded-xl">
                                            <Sparkles className="w-5 h-5 text-indigo-400" />
                                        </div>
                                        <h3 className="text-xl font-black text-white">Gemini Market Sentiment</h3>
                                    </div>
                                    {loading ? (
                                        <div className="flex flex-col items-center justify-center py-12 text-slate-500">
                                            <Loader2 className="w-10 h-10 animate-spin mb-4 text-indigo-500" />
                                            <p className="text-sm font-bold uppercase tracking-widest">Synthesizing Market Intelligence...</p>
                                        </div>
                                    ) : (
                                        <div className="prose prose-invert prose-sm max-w-none text-slate-300 leading-relaxed font-medium">
                                            <ReactMarkdown>{analysis || ''}</ReactMarkdown>
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
                                
                                {loading ? (
                                    <div className="py-24 flex flex-col items-center gap-6">
                                        <div className="w-20 h-20 relative">
                                            <div className="absolute inset-0 border-4 border-indigo-500/10 rounded-full" />
                                            <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                                            <BrainCircuit className="absolute inset-0 m-auto w-8 h-8 text-indigo-500 animate-pulse" />
                                        </div>
                                        <div className="text-center">
                                            <p className="text-white font-black text-sm uppercase tracking-[0.2em] mb-2">Processing Neural Insights</p>
                                            <p className="text-slate-500 text-xs font-medium">Calculating signals, trend & sentiment score...</p>
                                        </div>
                                    </div>
                                ) : prediction ? (
                                    <>
                                        {/* AI Signals & Market Sentiment Section */}
                                        <div className="space-y-4 mb-8">
                                            <div className="flex items-center gap-2 mb-2 px-1">
                                                <Sparkles className="w-4 h-4 text-indigo-400" />
                                                <h3 className="text-[10px] font-black text-indigo-300 uppercase tracking-[0.3em]">Neural Consensus Engine</h3>
                                            </div>
                                            
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                {/* 1. Recommendation Signal */}
                                                <div className={`p-6 rounded-[2.5rem] border-2 transition-all duration-500 flex flex-col justify-between overflow-hidden relative group ${
                                                    prediction.insights.recommendation === 'BUY' ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400' :
                                                    prediction.insights.recommendation === 'SELL' ? 'border-rose-500/40 bg-rose-500/10 text-rose-400' :
                                                    'border-amber-500/40 bg-amber-500/10 text-amber-400'
                                                }`}>
                                                    <div className="absolute inset-0 bg-current opacity-[0.03] -z-10 group-hover:opacity-[0.06] transition-opacity" />
                                                    <div className="flex items-center justify-between mb-4">
                                                        <span className="text-[9px] font-black uppercase tracking-widest opacity-60">Trading Signal</span>
                                                        <Target className="w-4 h-4 opacity-40" />
                                                    </div>
                                                    <div className="flex items-end justify-between">
                                                        <div>
                                                            <div className="text-4xl font-black tracking-tighter mb-1">{prediction.insights.recommendation}</div>
                                                            <div className="text-[10px] font-bold uppercase tracking-widest opacity-80">Signal Strength</div>
                                                        </div>
                                                        <div className="text-2xl font-black">{prediction.insights.recommendationStrength}%</div>
                                                    </div>
                                                </div>

                                                {/* 2. Trend Classification */}
                                                <div className={`p-6 rounded-[2.5rem] border-2 transition-all duration-500 flex flex-col justify-between overflow-hidden relative group ${
                                                    prediction.insights.trend === 'BULLISH' ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400' :
                                                    prediction.insights.trend === 'BEARISH' ? 'border-rose-500/40 bg-rose-500/10 text-rose-400' :
                                                    'border-indigo-500/40 bg-indigo-500/10 text-indigo-400'
                                                }`}>
                                                    <div className="absolute inset-0 bg-current opacity-[0.03] -z-10" />
                                                    <div className="flex items-center justify-between mb-4">
                                                        <span className="text-[9px] font-black uppercase tracking-widest opacity-60">Market Trend</span>
                                                        {prediction.insights.trend === 'BULLISH' ? <TrendingUp className="w-4 h-4 opacity-40" /> :
                                                         prediction.insights.trend === 'BEARISH' ? <TrendingDown className="w-4 h-4 opacity-40" /> :
                                                         <Activity className="w-4 h-4 opacity-40" />}
                                                    </div>
                                                    <div className="flex items-end justify-between">
                                                        <div>
                                                            <div className="text-4xl font-black tracking-tighter mb-1">{prediction.insights.trend}</div>
                                                            <div className="text-[10px] font-bold uppercase tracking-widest opacity-80">Classification</div>
                                                        </div>
                                                        <div className="p-2 rounded-xl bg-current/10">
                                                            {prediction.insights.trend === 'BULLISH' ? <Zap className="w-5 h-5" /> :
                                                             prediction.insights.trend === 'BEARISH' ? <ShieldCheck className="w-5 h-5" /> :
                                                             <Activity className="w-5 h-5" />}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* 3. Sentiment Score */}
                                                <div className="p-6 rounded-[2.5rem] border-2 border-indigo-500/40 bg-indigo-500/10 text-indigo-400 transition-all duration-500 flex flex-col justify-between overflow-hidden relative group">
                                                    <div className="absolute inset-0 bg-current opacity-[0.03] -z-10" />
                                                    <div className="flex items-center justify-between mb-4">
                                                        <span className="text-[9px] font-black uppercase tracking-widest opacity-60">Social Sentiment</span>
                                                        <Gauge className="w-4 h-4 opacity-40" />
                                                    </div>
                                                    <div className="flex items-end justify-between">
                                                        <div>
                                                            <div className="text-4xl font-black tracking-tighter mb-1">{prediction.insights.sentimentScore}<span className="text-sm opacity-60">/100</span></div>
                                                            <div className="text-[10px] font-bold uppercase tracking-widest opacity-80">{prediction.insights.sentimentLabel}</div>
                                                        </div>
                                                        <div className="p-2 rounded-xl bg-current/10">
                                                            <Gauge className="w-5 h-5" />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                    {/* Original Forecast Grid */}
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            {[
                                                { label: 'Short-term Prediction', data: prediction.hour, time: '1H' },
                                                { label: 'Intraday Prediction', data: prediction.day, time: '24H' },
                                                { label: 'Positional Target', data: prediction.week, time: '7D' },
                                            ].map((forecast, i) => {
                                                const isUp = (forecast.data.change ?? 0) >= 0;
                                                return (
                                                    <div key={i} className="group relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem] p-6 hover:bg-white/10 transition-all duration-300">
                                                        <div className="flex justify-between items-start mb-4">
                                                            <div className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">{forecast.label}</div>
                                                            <div className="px-2 py-0.5 rounded bg-white/10 text-[9px] font-bold text-white/50">{forecast.time}</div>
                                                        </div>
                                                        <div className="text-3xl font-black text-white mb-1 tracking-tight">
                                                            ${forecast.data.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                        </div>
                                                        <div className={`text-sm font-bold flex items-center gap-1.5 ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                                                            {isUp ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                                                            {isUp ? '+' : ''}{forecast.data.change.toFixed(2)}%
                                                        </div>
                                                        <div className="mt-6 pt-4 border-t border-white/5">
                                                            <div className="flex items-center gap-2 mb-2">
                                                                <div className={`w-1.5 h-1.5 rounded-full ${isUp ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500 animate-pulse'}`} />
                                                                <div className="text-[9px] font-black text-white/30 uppercase tracking-widest">Local Insight</div>
                                                            </div>
                                                            <div className="text-xs font-semibold text-slate-400 leading-snug h-10 overflow-hidden line-clamp-2 italic">
                                                                "{forecast.data.sentiment}"
                                                            </div>
                                                        </div>
                                                        {/* Hover Glow */}
                                                        <div className={`absolute -inset-px rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10 bg-gradient-to-br ${isUp ? 'from-emerald-500/20 to-transparent' : 'from-rose-500/20 to-transparent'}`} />
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        {/* Technical Reliability Metrics */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4">
                                            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 relative overflow-hidden group">
                                                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                                <div className="flex items-center gap-3 mb-8">
                                                    <div className="p-2 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
                                                        <ShieldCheck className="w-5 h-5 text-indigo-400" />
                                                    </div>
                                                    <h4 className="text-sm font-black text-white uppercase tracking-[0.2em]">Risk Analysis Engine</h4>
                                                </div>
                                                <div className="space-y-8">
                                                    <div>
                                                        <div className="flex justify-between text-[11px] font-black text-slate-500 mb-3 uppercase tracking-widest">
                                                            <span>Signal Calibration Strength</span>
                                                            <span className="text-white drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]">{prediction.metrics.confidence}%</span>
                                                        </div>
                                                        <div className="h-2.5 w-full bg-black/40 rounded-full p-0.5 border border-white/5 overflow-hidden">
                                                            <div 
                                                                className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 rounded-full shadow-[0_0_15px_rgba(99,102,241,0.6)] transition-all duration-1000" 
                                                                style={{ width: `${prediction.metrics.confidence}%` }}
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div className="p-5 bg-black/20 rounded-3xl border border-white/5 text-center group/metric">
                                                            <div className="text-[9px] font-black text-slate-500 uppercase mb-2 tracking-widest group-hover/metric:text-indigo-400 transition-colors">Vol RMSE</div>
                                                            <div className="text-xl font-mono font-black text-white">{prediction.metrics.rmse.toFixed(4)}</div>
                                                        </div>
                                                        <div className="p-5 bg-black/20 rounded-3xl border border-white/5 text-center group/metric">
                                                            <div className="text-[9px] font-black text-slate-500 uppercase mb-2 tracking-widest group-hover/metric:text-indigo-400 transition-colors">MAE Error</div>
                                                            <div className="text-xl font-mono font-black text-white">{prediction.metrics.mae.toFixed(4)}</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 flex flex-col items-start">
                                                <div className="flex items-center gap-3 mb-6">
                                                    <div className="p-2 bg-slate-500/10 rounded-xl border border-slate-500/20">
                                                        <Info className="w-5 h-5 text-slate-400" />
                                                    </div>
                                                    <h4 className="text-sm font-black text-white uppercase tracking-[0.2em]">Neural Reasoning</h4>
                                                </div>
                                                <div className="relative">
                                                    <p className="text-sm text-slate-300 font-medium leading-relaxed italic border-l-4 border-indigo-500/40 pl-6 py-2">
                                                        "{prediction.reasoning}"
                                                    </p>
                                                    <Sparkles className="absolute -top-4 -right-2 w-4 h-4 text-indigo-500/20" />
                                                </div>
                                                <div className="mt-auto pt-8 w-full">
                                                    <div className="px-4 py-3 bg-indigo-500/5 rounded-2xl border border-indigo-500/10 flex items-center gap-3">
                                                        <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                                                        <span className="text-[10px] font-black text-indigo-400/80 uppercase tracking-widest leading-none">Decision Engine V1.0.4 - Local Mode</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <div className="py-20 text-center">
                                        <p className="text-slate-500">Failed to generate AI predictions. Please try refreshing.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CoinModal;