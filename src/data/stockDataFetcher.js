/**
 * 股票数据获取模块
 * 负责从各种API获取股票价格和新闻数据
 */

import axios from 'axios';
import dotenv from 'dotenv';

// 加载环境变量
dotenv.config();

class StockDataFetcher {
  /**
   * 创建数据获取器实例
   * @param {Object} config - 配置选项
   */
  constructor(config = {}) {
    this.config = config;
    this.apiKey = config.apiKey || process.env.STOCK_API_KEY;
    this.newsApiKey = config.newsApiKey || process.env.NEWS_API_KEY;
    this.dataProvider = config.dataProvider || 'yahoo'; // 默认使用雅虎财经API
    console.log('数据获取器实例创建成功', process.env);
  }


  /**
   * 获取股票价格数据
   * @param {string} symbol - 股票代码或名称
   * @param {number} period - 获取天数
   * @returns {Promise<Object>} 股票价格数据
   */
  async fetchStockData(symbol, period = 30) {
    try {
      // 标准化股票代码
      const normalizedSymbol = this._normalizeSymbol(symbol);

      // 根据数据提供商选择不同的API
      switch (this.dataProvider) {
        case 'alphavantage':
          return await this._fetchFromAlphaVantage(normalizedSymbol, period);
        case 'yahoo':
          return await this._fetchFromYahoo(normalizedSymbol, period);
        default:
          throw new Error(`不支持的数据提供商: ${this.dataProvider}`);
      }
    } catch (error) {
      console.error('获取股票数据失败:', error);
      throw error;
    }
  }

  /**
   * 获取股票相关新闻
   * @param {string} symbol - 股票代码或名称
   * @param {number} days - 获取最近几天的新闻
   * @returns {Promise<Array>} 新闻数据数组
   */
  async fetchNewsData(symbol, days = 7) {
    try {
      // 获取公司名称（可能需要额外API调用）
      const companyName = await this._getCompanyName(symbol);

      // 使用NewsAPI获取新闻
      const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(companyName)}&language=zh&sortBy=publishedAt&apiKey=${this.newsApiKey}`;

      const response = await axios.get(url);
      console.log(url, response.data);

      if (response.data && response.data.articles) {
        return response.data.articles.slice(0, 10); // 返回前10条新闻
      }

      return [];
    } catch (error) {
      console.error('获取新闻数据失败:', error);
      return []; // 返回空数组而不是抛出错误，因为新闻是可选的
    }
  }



  /**
   * 从Yahoo Finance获取数据
   * @private
   */
  /**
   * 从Yahoo Finance获取数据
   * @private
   */
  async _fetchFromYahoo(symbol, period) {
    try {
      // 构建Yahoo Finance API URL
      // 使用Yahoo Finance的查询1d历史数据
      const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=${period}d`;

      const response = await axios.get(url);
      const data = response.data;

      // 检查响应是否有效
      if (!data || !data.chart || !data.chart.result || data.chart.result.length === 0) {
        throw new Error('无效的Yahoo Finance API响应格式');
      }

      const result = data.chart.result[0];
      const quote = result.indicators.quote[0];
      const timestamps = result.timestamp;

      // 获取股票名称
      const stockName = result.meta.symbol || symbol;

      // 解析数据，转换为标准格式
      const prices = [];

      for (let i = 0; i < timestamps.length; i++) {
        // 跳过无效数据点
        if (!quote.open[i] || !quote.close[i] || !quote.high[i] || !quote.low[i]) {
          continue;
        }

        // 将时间戳转换为日期格式
        const date = new Date(timestamps[i] * 1000);
        const formattedDate = date.toISOString().split('T')[0]; // 格式: YYYY-MM-DD

        prices.push({
          date: formattedDate,
          open: parseFloat(quote.open[i]),
          close: parseFloat(quote.close[i]),
          high: parseFloat(quote.high[i]),
          low: parseFloat(quote.low[i]),
          volume: parseInt(quote.volume[i], 10)
        });
      }

      // 按日期降序排序
      prices.sort((a, b) => new Date(b.date) - new Date(a.date));
      console.log('雅虎数据', {
        symbol,
        name: stockName,
        prices
      });

      return {
        symbol,
        name: stockName,
        prices
      };
    } catch (error) {
      console.error('获取Yahoo Finance数据失败:', error);
      throw new Error(`Yahoo Finance API错误: ${error.message}`);
    }
  }

  /**
   * 标准化股票代码
   * @private
   */
  _normalizeSymbol(symbol) {
    // 处理中国股票代码格式
    if (/^\d{6}$/.test(symbol)) {
      // 上海证券交易所
      if (['6', '9', '7'].includes(symbol[0])) {
        return `${symbol}.SS`; // 雅虎财经格式
      }
      // 深圳证券交易所
      return `${symbol}.SZ`; // 雅虎财经格式
    }

    // 如果已经是腾讯格式的代码（sh或sz开头），转换为雅虎格式
    const tencentFormat = /^(sh|sz)(\d{6})$/i;
    const tencentMatch = symbol.match(tencentFormat);
    if (tencentMatch) {
      const code = tencentMatch[2];
      const exchange = tencentMatch[1].toLowerCase();
      if (exchange === 'sh') {
        return `${code}.SS`;
      } else if (exchange === 'sz') {
        return `${code}.SZ`;
      }
    }

    // 如果已经是雅虎格式的代码，直接返回
    if (/^\d{6}\.(SS|SZ)$/i.test(symbol)) {
      return symbol.toUpperCase();
    }

    // 处理美股代码（不需要添加后缀）
    if (/^[A-Za-z]{1,5}$/.test(symbol)) {
      return symbol.toUpperCase();
    }

    // 无法识别的格式，返回原始代码
    return symbol;
  }

  /**
   * 获取公司名称
   * @private
   */
  async _getCompanyName(symbol) {
    // 实际项目中可能需要额外API调用获取公司名称
    // 这里简化处理，直接返回股票代码
    return symbol;
  }


  /**
   * 从Alpha Vantage API获取数据
   * @private
   */
  async _fetchFromAlphaVantage(symbol, period) {
    const url = `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${symbol}&outputsize=full&apikey=${this.apiKey}`;

    const response = await axios.get(url);
    const data = response.data;

    if (data['Error Message']) {
      throw new Error(`Alpha Vantage API错误: ${data['Error Message']}`);
    }

    if (!data['Time Series (Daily)']) {
      throw new Error('无效的API响应格式');
    }

    // 解析数据
    const timeSeriesData = data['Time Series (Daily)'];
    const dates = Object.keys(timeSeriesData).sort((a, b) => new Date(b) - new Date(a));

    // 只获取指定周期的数据
    const limitedDates = dates.slice(0, period);

    const prices = limitedDates.map(date => {
      const dailyData = timeSeriesData[date];
      return {
        date,
        open: parseFloat(dailyData['1. open']),
        high: parseFloat(dailyData['2. high']),
        low: parseFloat(dailyData['3. low']),
        close: parseFloat(dailyData['4. close']),
        volume: parseInt(dailyData['5. volume'], 10)
      };
    });

    return {
      symbol,
      name: data['Meta Data'] ? data['Meta Data']['2. Symbol'] : symbol,
      prices
    };
  }
}

export default StockDataFetcher;  