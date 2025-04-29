# 股票分析工具包

这是一个功能强大的股票分析Node.js工具包，可以获取股票数据、计算技术指标、分析新闻情感并预测股票趋势。

## 功能特点

- 获取股票价格数据（支持美股和中国股票）
- 计算多种技术指标：
  - 布林带(BOLL)
  - 指数移动平均线(EMA)
  - 抛物线转向指标(SAR)
  - MACD(9,21,7)
  - 能量潮指标(OBV)
  - KDJ指标
  - 成交量分析
- 分析股票相关新闻的情感倾向
- 综合技术指标和新闻分析预测股票趋势
- 模块化设计，易于扩展和集成其他API

## 安装

```bash
npm install stock-analysis-mcp
```

## 快速开始

### 基本使用

```javascript
const StockAnalysis = require('stock-analysis-mcp');

async function analyzeStock() {
  // 创建股票分析实例
  const stockAnalyzer = new StockAnalysis({
    apiKey: 'your_alphavantage_api_key',
    newsApiKey: 'your_newsapi_key',
    dataProvider: 'alphavantage'
  });

  // 分析股票趋势
  const result = await stockAnalyzer.analyzeTrend('AAPL', {
    period: 30,
    includeNews: true
  });

  console.log(`趋势预测: ${result.prediction.direction} (${result.prediction.strength})`);
  console.log(`预测结论: ${result.prediction.conclusion}`);
}

analyzeStock();
```

### 环境变量配置

你也可以通过环境变量设置API密钥。创建一个`.env`文件：

```
STOCK_API_KEY=your_alphavantage_api_key
NEWS_API_KEY=your_newsapi_key
```

然后简化代码：

```javascript
const StockAnalysis = require('stock-analysis-mcp');
const stockAnalyzer = new StockAnalysis();

// 其余代码不变
```

## API文档

### StockAnalysis 类

#### 构造函数

```javascript
new StockAnalysis(config)
```

**参数：**
- `config` (Object): 配置选项
  - `apiKey` (String): 股票数据API密钥
  - `newsApiKey` (String): 新闻API密钥
  - `dataProvider` (String): 数据提供商名称，目前支持 'alphavantage'

#### 方法

##### analyzeTrend(symbol, options)

分析股票并预测趋势。

**参数：**
- `symbol` (String): 股票代码或名称
- `options` (Object): 分析选项
  - `period` (Number): 分析周期（天数），默认30
  - `includeNews` (Boolean): 是否包含新闻分析，默认true

**返回值：**
- Promise<Object>: 包含以下属性的对象
  - `symbol` (String): 股票代码
  - `name` (String): 股票名称
  - `lastPrice` (Number): 最新价格
  - `indicators` (Object): 技术指标数据
    - `boll` (Object): 布林带指标
    - `ema` (Object): EMA指标
    - `sar` (Object): SAR指标
    - `macd` (Object): MACD指标
    - `obv` (Object): OBV指标
    - `kdj` (Object): KDJ指标
    - `volume` (Object): 成交量指标
  - `newsAnalysis` (Object): 新闻分析结果
    - `sentiment` (String): 整体情感倾向
    - `score` (Number): 情感分数
    - `articles` (Array): 分析后的文章数据
    - `keywords` (Array): 热点关键词
  - `prediction` (Object): 趋势预测结果
    - `direction` (String): 趋势方向（上涨/下跌/震荡）
    - `strength` (String): 趋势强度
    - `score` (Number): 综合评分
    - `conclusion` (String): 预测结论

## 获取API密钥

### Alpha Vantage API

1. 访问 [Alpha Vantage官网](https://www.alphavantage.co/support/#api-key)
2. 注册并获取免费API密钥

### News API

1. 访问 [News API官网](https://newsapi.org/register)
2. 注册并获取API密钥

## 扩展和自定义

该工具包采用模块化设计，可以轻松扩展和自定义：

- 添加新的数据提供商：扩展`StockDataFetcher`类
- 添加新的技术指标：扩展`TechnicalIndicators`类
- 自定义趋势预测算法：修改`TrendPredictor`类

## 注意事项

- Alpha Vantage免费API有调用频率限制（每分钟5次，每天500次）
- News API在免费计划中也有使用限制

## 许可证

MIT