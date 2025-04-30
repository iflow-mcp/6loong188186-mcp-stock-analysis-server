/**
 * 股票分析工具包主入口
 * 提供股票技术指标计算和新闻分析功能
 */

import StockDataFetcher from '../data/stockDataFetcher.js';
import NewsAnalyzer from '../analysis/newsAnalyzer.js';
import TechnicalIndicators from '../analysis/technicalIndicators.js';
import TrendPredictor from '../prediction/trendPredictor.js';

/**
 * 股票分析类 - 主要接口
 */
class StockAnalysis {
  /**
   * 创建股票分析实例
   * @param {Object} config - 配置选项
   * @param {string} config.apiKey - 股票数据API密钥
   * @param {string} config.newsApiKey - 新闻API密钥
   * @param {string} config.dataProvider - 数据提供商名称 (默认: 'alphavantage')
   */
  constructor(config = {}) {
    this.config = {
      dataProvider: 'alphavantage',
      ...config
    };

    this.dataFetcher = new StockDataFetcher(this.config);
    this.indicators = new TechnicalIndicators();
    this.newsAnalyzer = new NewsAnalyzer(this.config);
    this.trendPredictor = new TrendPredictor();
  }

  /**
   * 分析股票并预测趋势
   * @param {string} symbol - 股票代码或名称
   * @param {Object} options - 分析选项
   * @param {number} options.period - 分析周期（天数）
   * @param {boolean} options.includeNews - 是否包含新闻分析
   * @returns {Promise<Object>} 分析结果和趋势预测
   */
  async analyzeTrend(symbol, options = { period: 30, includeNews: true }) {
    try {
      // 获取股票数据
      const stockData = await this.dataFetcher.fetchStockData(symbol, options.period);

      if (!stockData || !stockData.prices || stockData.prices.length === 0) {
        throw new Error(`无法获取股票 ${symbol} 的数据`);
      }

      // 计算技术指标
      const indicators = this.calculateIndicators(stockData.prices);
      console.log('indicators值', indicators);

      // 获取新闻数据（如果需要）
      let newsAnalysis = null;
      if (options.includeNews && process.env.NEWS_API_KEY) {
        const newsData = await this.dataFetcher.fetchNewsData(symbol);
        newsAnalysis = await this.newsAnalyzer.analyzeNews(newsData);
      }

      // 预测趋势
      const prediction = this.trendPredictor.predictTrend(indicators, newsAnalysis);

      return {
        symbol: stockData.symbol,
        name: stockData.name,
        lastPrice: stockData.prices[0].close,
        indicators,
        newsAnalysis,
        prediction,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      // console.error('分析趋势时出错:', error);
      throw error;
    }
  }

  /**
   * 计算所有技术指标
   * @param {Array} prices - 价格数据数组
   * @returns {Object} 计算出的技术指标
   */
  calculateIndicators(prices) {
    return {
      boll: this.indicators.calculateBOLL(prices),
      ema: this.indicators.calculateEMA(prices),
      sar: this.indicators.calculateSAR(prices),
      macd: this.indicators.calculateMACD(prices),
      obv: this.indicators.calculateOBV(prices),
      rsi: this.indicators.calculateRSI(prices),
      volume: this.indicators.calculateVolume(prices)
    };
  }
}

export default StockAnalysis;