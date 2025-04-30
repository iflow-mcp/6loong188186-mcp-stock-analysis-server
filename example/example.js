import { analyzeStock } from '../src/functionCall/analyzeStock.js';
process.env.NODE_ENV = 'development';
// 非必填
process.env.NEWS_API_KEY = '';

analyzeStock({ symbol: 'tsla' });