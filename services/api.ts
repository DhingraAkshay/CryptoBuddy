import { Coin } from '../types';

const API_URL = 'https://api.coingecko.com/api/v3';
const CACHE_KEY = 'cryptobuddy_last_data';
const LAST_FETCH_TIME_KEY = 'cryptobuddy_last_fetch_ts';

// Expanded high-quality mock data for a robust fallback experience
const MOCK_COINS: Coin[] = [
    {
        id: 'bitcoin', symbol: 'btc', name: 'Bitcoin', image: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png',
        current_price: 91542.12, market_cap: 1800000000000, market_cap_rank: 1, total_volume: 45000000000,
        price_change_percentage_24h: 2.5, sparkline_in_7d: { price: [88000, 89000, 88500, 90000, 91000, 90500, 91542] },
        fully_diluted_valuation: 1900000000000, high_24h: 92000, low_24h: 89000, price_change_24h: 2200, market_cap_change_24h: 50000000, market_cap_change_percentage_24h: 2.5, circulating_supply: 19000000, total_supply: 21000000, max_supply: 21000000, ath: 94000, ath_change_percentage: -2, ath_date: '2024-11-14', atl: 67, atl_change_percentage: 100000, atl_date: '2013-07-06', roi: null, last_updated: new Date().toISOString()
    },
    {
        id: 'ethereum', symbol: 'eth', name: 'Ethereum', image: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
        current_price: 3112.17, market_cap: 376000000000, market_cap_rank: 2, total_volume: 17000000000,
        price_change_percentage_24h: 1.36, sparkline_in_7d: { price: [3000, 3050, 3020, 3080, 3100, 3120, 3112] },
        fully_diluted_valuation: 376000000000, high_24h: 3200, low_24h: 3000, price_change_24h: 45, market_cap_change_24h: 1000000, market_cap_change_percentage_24h: 1.36, circulating_supply: 120000000, total_supply: 120000000, max_supply: null, ath: 4878, ath_change_percentage: -35, ath_date: '2021-11-10', atl: 0.42, atl_change_percentage: 700000, atl_date: '2015-10-21', roi: null, last_updated: new Date().toISOString()
    },
    {
        id: 'tether', symbol: 'usdt', name: 'Tether', image: 'https://assets.coingecko.com/coins/images/325/large/Tether.png',
        current_price: 1.00, market_cap: 125000000000, market_cap_rank: 3, total_volume: 55000000000,
        price_change_percentage_24h: 0.01, sparkline_in_7d: { price: [1, 1, 1, 1, 1, 1, 1] },
        fully_diluted_valuation: 125000000000, high_24h: 1.01, low_24h: 0.99, price_change_24h: 0.001, market_cap_change_24h: 10000, market_cap_change_percentage_24h: 0.01, circulating_supply: 125000000000, total_supply: 125000000000, max_supply: null, ath: 1.32, ath_change_percentage: -24, ath_date: '2018-07-24', atl: 0.57, atl_change_percentage: 75, atl_date: '2015-03-02', roi: null, last_updated: new Date().toISOString()
    },
    {
        id: 'solana', symbol: 'sol', name: 'Solana', image: 'https://assets.coingecko.com/coins/images/4128/large/solana.png',
        current_price: 214.23, market_cap: 101000000000, market_cap_rank: 4, total_volume: 8500000000,
        price_change_percentage_24h: 6.12, sparkline_in_7d: { price: [180, 195, 192, 200, 210, 208, 214] },
        fully_diluted_valuation: 120000000000, high_24h: 220, low_24h: 180, price_change_24h: 12, market_cap_change_24h: 5000000, market_cap_change_percentage_24h: 6.12, circulating_supply: 470000000, total_supply: 580000000, max_supply: null, ath: 259, ath_change_percentage: -17, ath_date: '2021-11-06', atl: 0.50, atl_change_percentage: 42000, atl_date: '2020-05-11', roi: null, last_updated: new Date().toISOString()
    },
    {
        id: 'ripple', symbol: 'xrp', name: 'XRP', image: 'https://assets.coingecko.com/coins/images/44/large/xrp-symbol-white-128.png',
        current_price: 1.12, market_cap: 64000000000, market_cap_rank: 6, total_volume: 5100000000,
        price_change_percentage_24h: 12.25, sparkline_in_7d: { price: [0.68, 0.79, 0.85, 0.91, 1.05, 1.08, 1.12] },
        fully_diluted_valuation: 112000000000, high_24h: 1.20, low_24h: 0.65, price_change_24h: 0.12, market_cap_change_24h: 7000000, market_cap_change_percentage_24h: 12.25, circulating_supply: 56000000000, total_supply: 100000000000, max_supply: 100000000000, ath: 3.40, ath_change_percentage: -67, ath_date: '2018-01-07', atl: 0.002, atl_change_percentage: 50000, atl_date: '2014-05-22', roi: null, last_updated: new Date().toISOString()
    },
    {
        id: 'dogecoin', symbol: 'doge', name: 'Dogecoin', image: 'https://assets.coingecko.com/coins/images/5/large/dogecoin.png',
        current_price: 0.38, market_cap: 56000000000, market_cap_rank: 7, total_volume: 9100000000,
        price_change_percentage_24h: -4.12, sparkline_in_7d: { price: [0.42, 0.40, 0.41, 0.39, 0.38, 0.385, 0.38] },
        fully_diluted_valuation: 56000000000, high_24h: 0.45, low_24h: 0.35, price_change_24h: -0.02, market_cap_change_24h: -2000000, market_cap_change_percentage_24h: -4.12, circulating_supply: 146000000000, total_supply: 146000000000, max_supply: null, ath: 0.73, ath_change_percentage: -48, ath_date: '2021-05-08', atl: 0.00008, atl_change_percentage: 450000, atl_date: '2015-05-06', roi: null, last_updated: new Date().toISOString()
    },
    {
        id: 'cardano', symbol: 'ada', name: 'Cardano', image: 'https://assets.coingecko.com/coins/images/975/large/cardano.png',
        current_price: 0.78, market_cap: 28000000000, market_cap_rank: 9, total_volume: 1200000000,
        price_change_percentage_24h: 2.15, sparkline_in_7d: { price: [0.70, 0.72, 0.75, 0.74, 0.76, 0.77, 0.78] },
        fully_diluted_valuation: 35000000000, high_24h: 0.82, low_24h: 0.69, price_change_24h: 0.02, market_cap_change_24h: 500000, market_cap_change_percentage_24h: 2.15, circulating_supply: 35000000000, total_supply: 45000000000, max_supply: 45000000000, ath: 3.09, ath_change_percentage: -74.7, ath_date: '2021-09-02', atl: 0.019, atl_change_percentage: 3900, atl_date: '2020-03-13', roi: null, last_updated: new Date().toISOString()
    }
];

export interface FetchResponse {
    data: Coin[];
    source: 'live' | 'cache' | 'mock';
}

const jitterPrices = (coins: Coin[]): Coin[] => {
    return coins.map(coin => ({
        ...coin,
        current_price: coin.current_price * (1 + (Math.random() * 0.002 - 0.001)),
        last_updated: new Date().toISOString()
    }));
};

/**
 * Ensures we don't bombard the API too quickly, staying within public limits.
 */
const canFetch = (): boolean => {
    const last = localStorage.getItem(LAST_FETCH_TIME_KEY);
    if (!last) return true;
    const now = Date.now();
    const diff = now - parseInt(last);
    return diff > 10000; // 10 second minimum interval
};

const fetchWithRetry = async (url: string, retries = 1, backoff = 2000): Promise<Response> => {
    try {
        const response = await fetch(url);
        if (response.status === 429 && retries > 0) {
            console.warn(`Throttled. Retrying in ${backoff}ms...`);
            await new Promise(resolve => setTimeout(resolve, backoff));
            return fetchWithRetry(url, retries - 1, backoff * 2);
        }
        return response;
    } catch (e) {
        if (retries > 0) {
            await new Promise(resolve => setTimeout(resolve, backoff));
            return fetchWithRetry(url, retries - 1, backoff * 2);
        }
        throw e;
    }
};

export const fetchCoins = async (): Promise<FetchResponse> => {
    if (!canFetch()) {
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached) return { data: jitterPrices(JSON.parse(cached)), source: 'cache' };
        return { data: jitterPrices(MOCK_COINS), source: 'mock' };
    }

    try {
        if (!window.navigator.onLine) {
            throw new Error('Device is offline');
        }

        const response = await fetchWithRetry(
            `${API_URL}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=true`
        );
        
        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }
        
        const data = await response.json();
        
        localStorage.setItem(CACHE_KEY, JSON.stringify(data));
        localStorage.setItem(LAST_FETCH_TIME_KEY, Date.now().toString());

        return { data, source: 'live' };
    } catch (error) {
        console.warn('CryptoBuddy: Failover triggered.', error);
        
        try {
            const cached = localStorage.getItem(CACHE_KEY);
            if (cached) {
                return { data: jitterPrices(JSON.parse(cached)), source: 'cache' };
            }
        } catch (e) {}

        return { data: jitterPrices(MOCK_COINS), source: 'mock' };
    }
};