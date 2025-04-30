/**
 * 股票分析工具包使用示例
 */

// 导入股票分析包
import StockAnalysis from './StockAnalysisClass.js';

// 创建.env文件并设置API密钥
// STOCK_API_KEY=your_alphavantage_api_key
// NEWS_API_KEY=your_newsapi_key

export async function analyzeStock({ symbol = 'nvda' }) {
  try {
    // 创建股票分析实例
    const stockAnalyzer = new StockAnalysis({
      // 可以直接在这里提供API密钥，或者通过环境变量设置
      // apiKey: 'your_alphavantage_api_key',
      // newsApiKey: 'your_newsapi_key',
      dataProvider: 'yahoo' // 目前支持 'alphavantage'
    });

    // 分析股票趋势
    // 可以使用股票代码（如 'AAPL'）或中国股票代码（如 '600519'）
    const result = await stockAnalyzer.analyzeTrend(symbol, {
      period: 30, // 分析30天的数据
      includeNews: true // 包含新闻分析
    });



    // 打印分析结果
    // console.log('===== 股票分析结果 =====');
    // console.log(`股票代码: ${result.symbol}`);
    // console.log(`股票名称: ${result.name}`);
    // console.log(`最新价格: ${result.lastPrice}`);
    // console.log('\n===== 技术指标 =====');
    // console.log('BOLL指标:', result.indicators.boll);
    // console.log('EMA指标:', result.indicators.ema);
    // console.log('MACD指标:', result.indicators.macd);
    // console.log('RSI指标:', result.indicators.rsi);
    // console.log('SAR指标:', result.indicators.sar);
    // console.log('OBV指标:', result.indicators.obv);
    // console.log('成交量:', result.indicators.volume);

    if (result.newsAnalysis) {
      // console.log('\n===== 新闻分析 =====');
      // console.log(`情感倾向: ${result.newsAnalysis.sentiment}`);
      // console.log(`情感分数: ${result.newsAnalysis.score}`);
      // console.log('热点关键词:', result.newsAnalysis.keywords.join(', '));
      // console.log('相关新闻:');
      result.newsAnalysis.articles.forEach((article, index) => {
        // console.log(`${index + 1}. ${article.title} (情感: ${article.sentiment})`);
      });
    }

    // console.log('\n===== 趋势预测 =====');
    // console.log(`趋势方向: ${result.prediction.direction}`);
    // console.log(`趋势强度: ${result.prediction.strength}`);
    // console.log(`综合评分: ${result.prediction.score}`);
    // console.log(`预测结论: ${result.prediction.conclusion}`);
    let resultStr = '';
    const today = new Date().toLocaleDateString()
    resultStr +=`今天是${today}，以下是您请求的股票分析结果：\n`;
    resultStr += `===== 股票分析结果 =====\n`;
    resultStr += `股票代码: ${result.symbol}\n`;
    resultStr += `股票名称: ${result.name}\n`;
    resultStr += `最新价格: ${result.lastPrice}\n`;
    resultStr += '\n===== 技术指标 =====\n';
    resultStr += JSON.stringify(result.indicators, null, 2) + '\n';
    // resultStr += `BOLL指标: ${result.indicators.boll}\n`;
    // resultStr += `EMA指标: ${result.indicators.ema}\n`;
    // resultStr += `MACD指标: ${result.indicators.macd}\n`;
    // resultStr += `RSI指标: ${result.indicators.rsi}\n`;
    // resultStr += `SAR指标: ${result.indicators.sar}\n`;
    // resultStr += `OBV指标: ${result.indicators.obv}\n`;
    // resultStr += `成交量: ${result.indicators.volume}\n`;
    if (result.newsAnalysis) {
      resultStr += '\n===== 新闻分析 =====\n';
      resultStr += `情感倾向: ${result.newsAnalysis.sentiment}\n`;
      resultStr += `情感分数: ${result.newsAnalysis.score}\n`;
      resultStr += `热点关键词: ${result.newsAnalysis.keywords.join(', ')}\n`;
      resultStr += '相关新闻:\n';
      result.newsAnalysis.articles.forEach((article, index) => {
        resultStr += `${index + 1}. ${article.title} (情感: ${article.sentiment})\n`;
      });
    }
    resultStr += '\n===== 趋势预测 =====\n';
    resultStr += `趋势方向: ${result.prediction.direction}\n`;
    resultStr += `趋势强度: ${result.prediction.strength}\n`;
    resultStr += `综合评分: ${result.prediction.score}\n`;
    resultStr += `预测结论: ${result.prediction.conclusion}\n`;
    console.log(resultStr);
    return {
      content: [
        {
          type: 'text',
          text: resultStr
        },
      ]
    };

  } catch (error) {
    // // console.error('分析股票时出错:', error.message);
    return {
      content: [
        {
          type: 'text',
          text: '分析股票时出错:' + error.message
        },
      ]
    };
  }
}