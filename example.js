import { analyzeStock } from './src/functionCall/analyzeStock.js';
process.env.NODE_ENV = 'development';
process.env.NEWS_API_KEY = '76f1509276854c94b2faf017507bd450';

analyzeStock({ symbol: 'tsla' });