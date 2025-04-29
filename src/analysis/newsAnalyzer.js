/**
 * 新闻分析模块
 * 负责分析股票相关新闻并提取情感倾向
 */

const { SentimentAnalyzer } = require('node-nlp');

class NewsAnalyzer {
  /**
   * 创建新闻分析器实例
   * @param {Object} config - 配置选项
   */
  constructor(config = {}) {
    this.config = config;
    this.sentimentAnalyzer = new SentimentAnalyzer({ language: 'zh' });
  }

  /**
   * 分析新闻数据
   * @param {Array} newsData - 新闻数据数组
   * @returns {Object} 新闻分析结果
   */
  async analyzeNews(newsData) {
    if (!newsData || newsData.length === 0) {
      return {
        sentiment: 'neutral',
        score: 0,
        articles: [],
        keywords: []
      };
    }

    try {
      // 提取关键词和主题
      const keywords = this._extractKeywords(newsData);
      
      // 分析情感
      const sentimentResults = await Promise.all(
        newsData.map(article => this._analyzeSentiment(article.title + '. ' + (article.description || '')))
      );
      
      // 计算平均情感分数
      const totalScore = sentimentResults.reduce((sum, result) => sum + result.score, 0);
      const avgScore = totalScore / sentimentResults.length;
      
      // 确定整体情感
      let overallSentiment = 'neutral';
      if (avgScore > 0.2) overallSentiment = 'positive';
      if (avgScore < -0.2) overallSentiment = 'negative';
      
      // 准备分析后的文章数据
      const analyzedArticles = newsData.map((article, index) => ({
        title: article.title,
        url: article.url,
        publishedAt: article.publishedAt,
        sentiment: sentimentResults[index].sentiment,
        score: sentimentResults[index].score
      })).slice(0, 5); // 只返回前5篇文章
      
      return {
        sentiment: overallSentiment,
        score: avgScore,
        articles: analyzedArticles,
        keywords
      };
    } catch (error) {
      console.error('分析新闻时出错:', error);
      return {
        sentiment: 'neutral',
        score: 0,
        articles: [],
        keywords: [],
        error: error.message
      };
    }
  }

  /**
   * 分析文本情感
   * @private
   */
  async _analyzeSentiment(text) {
    try {
      const result = await this.sentimentAnalyzer.getSentiment(text);
      
      return {
        sentiment: result.vote,
        score: result.score
      };
    } catch (error) {
      console.error('情感分析出错:', error);
      return { sentiment: 'neutral', score: 0 };
    }
  }

  /**
   * 提取新闻关键词
   * @private
   */
  _extractKeywords(newsData) {
    // 简单的关键词提取实现
    // 实际项目中可能需要更复杂的NLP处理
    const allWords = newsData
      .map(article => (article.title + ' ' + (article.description || '')).toLowerCase())
      .join(' ')
      .split(/\s+/)
      .filter(word => word.length > 2) // 过滤短词
      .filter(word => !this._isStopWord(word)); // 过滤停用词
    
    // 计算词频
    const wordFreq = {};
    allWords.forEach(word => {
      wordFreq[word] = (wordFreq[word] || 0) + 1;
    });
    
    // 按频率排序并返回前10个关键词
    return Object.entries(wordFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(entry => entry[0]);
  }

  /**
   * 检查是否为停用词
   * @private
   */
  _isStopWord(word) {
    const stopWords = ['的', '了', '和', '是', '在', '有', '为', '与', '这', '那', 'the', 'and', 'is', 'in', 'to', 'a', 'of', 'for'];
    return stopWords.includes(word);
  }
}

module.exports = NewsAnalyzer;