/**
 * 趋势预测模块
 * 负责综合技术指标和新闻分析结果来预测股票趋势
 */

class TrendPredictor {
  /**
   * 预测股票趋势
   * @param {Object} indicators - 技术指标数据
   * @param {Object} newsAnalysis - 新闻分析结果
   * @returns {Object} 趋势预测结果
   */
  predictTrend(indicators, newsAnalysis) {
    // 技术指标评分
    const technicalScore = this._calculateTechnicalScore(indicators);

    // 新闻情感评分
    const newsScore = this._calculateNewsScore(newsAnalysis);

    // 综合评分 (技术指标权重70%，新闻权重30%)
    const totalScore = newsAnalysis ?
      technicalScore * 0.7 + newsScore * 0.3 :
      technicalScore;

    // 确定趋势方向和强度
    const direction = this._determineTrendDirection(totalScore);
    const strength = this._determineTrendStrength(totalScore);

    // 生成预测结论
    const conclusion = this._generateConclusion(direction, strength, indicators, newsAnalysis);

    return {
      direction,
      strength,
      score: totalScore,
      technicalScore,
      newsScore: newsAnalysis ? newsScore : null,
      conclusion
    };
  }

  /**
   * 计算技术指标综合评分
   * @private
   */
  _calculateTechnicalScore(indicators) {
    let score = 0;
    let totalWeight = 0;

    // BOLL指标评分 (权重: 15%)
    if (indicators.boll) {
      const bollScore = this._scoreBOLL(indicators.boll);
      score += bollScore * 15;
      totalWeight += 15;
    }

    // EMA指标评分 (权重: 15%)
    if (indicators.ema) {
      const emaScore = this._scoreEMA(indicators.ema);
      score += emaScore * 15;
      totalWeight += 15;
    }

    // SAR指标评分 (权重: 10%)
    if (indicators.sar) {
      const sarScore = this._scoreSAR(indicators.sar);
      score += sarScore * 10;
      totalWeight += 10;
    }

    // MACD指标评分 (权重: 20%)
    if (indicators.macd) {
      const macdScore = this._scoreMACD(indicators.macd);
      score += macdScore * 20;
      totalWeight += 20;
    }

    // OBV指标评分 (权重: 10%)
    if (indicators.obv) {
      const obvScore = this._scoreOBV(indicators.obv);
      score += obvScore * 10;
      totalWeight += 10;
    }


    // RSI指标评分 (权重: 15%)
    if (indicators.rsi) {
      const rsiScore = this._scoreRSI(indicators.rsi);
      score += rsiScore * 15;
      totalWeight += 15;
    }

    // 成交量指标评分 (权重: 15%)
    if (indicators.volume) {
      const volumeScore = this._scoreVolume(indicators.volume);
      score += volumeScore * 15;
      totalWeight += 15;
    }

    // 归一化评分 (-100 到 100)
    return totalWeight > 0 ? score / totalWeight : 0;
  }

  /**
   * 计算新闻分析评分
   * @private
   */
  _calculateNewsScore(newsAnalysis) {
    if (!newsAnalysis) return 0;

    // 将情感分数转换为 -100 到 100 的范围
    return newsAnalysis.score * 200; // 原始分数范围为 -0.5 到 0.5
  }

  /**
   * 评分BOLL指标
   * @private
   */
  _scoreBOLL(boll) {
    if (!boll) return 0;

    switch (boll.trend) {
      case '强势上涨': return 1;
      case '偏多': return 0.5;
      case '震荡加剧': return 0;
      case '偏空': return -0.5;
      case '强势下跌': return -1;
      default: return 0;
    }
  }

  /**
   * 评分EMA指标
   * @private
   */
  _scoreEMA(ema) {
    if (!ema) return 0;

    return ema.trend === '上升' ? 1 : -1;
  }

  /**
   * 评分SAR指标
   * @private
   */
  _scoreSAR(sar) {
    if (!sar) return 0;

    return sar.trend === '上升' ? 1 : -1;
  }

  /**
   * 评分MACD指标
   * @private
   */
  _scoreMACD(macd) {
    if (!macd) return 0;

    switch (macd.trend) {
      case '金叉看涨': return 1;
      case '多头加强': return 0.7;
      case '转多': return 0.5;
      case '偏多': return 0.3;
      case '偏空': return -0.3;
      case '转空': return -0.5;
      case '空头加强': return -0.7;
      case '死叉看跌': return -1;
      default: return 0;
    }
  }

  /**
   * 评分OBV指标
   * @private
   */
  _scoreOBV(obv) {
    if (!obv) return 0;

    switch (obv.trend) {
      case '强势上涨': return 1;
      case '温和上涨': return 0.5;
      case '温和下跌': return -0.5;
      case '强势下跌': return -1;
      default: return 0;
    }
  }


  /**
   * 评分RSI指标
   * @private
   */
  _scoreRSI(rsi) {
    if (!rsi) return 0;

    switch (rsi.trend) {
      case '超买': return -0.5; // RSI高于70，可能出现回调
      case '超卖': return 0.5; // RSI低于30，可能出现反弹
      case '偏多': return 0.6; // RSI在50-70之间，多头市场
      case '偏空': return -0.6; // RSI在30-50之间，空头市场
      case '未知': return 0;
      default: return 0;
    }
  }

  /**
   * 评分成交量指标
   * @private
   */
  _scoreVolume(volume) {
    if (!volume) return 0;

    // 成交量变化与趋势的关系
    if (volume.trend === '放量' && volume.change > 0.2) return 0.8;
    if (volume.trend === '放量' && volume.change > 0) return 0.4;
    if (volume.trend === '平稳') return 0;
    if (volume.trend === '缩量' && volume.change < 0) return -0.4;
    if (volume.trend === '缩量' && volume.change < -0.2) return -0.8;

    return 0;
  }

  /**
   * 确定趋势方向
   * @private
   */
  _determineTrendDirection(score) {
    if (score > 20) return '上涨';
    if (score < -20) return '下跌';
    return '震荡';
  }

  /**
   * 确定趋势强度
   * @private
   */
  _determineTrendStrength(score) {
    const absScore = Math.abs(score);

    if (absScore > 70) return '极强';
    if (absScore > 50) return '强';
    if (absScore > 30) return '中等';
    if (absScore > 10) return '弱';
    return '微弱';
  }

  /**
   * 生成预测结论
   * @private
   */
  _generateConclusion(direction, strength, indicators, newsAnalysis) {
    let conclusion = `综合技术指标分析，该股票呈${strength}${direction}趋势。`;

    // 添加关键指标信息
    if (indicators.macd && indicators.macd.trend) {
      conclusion += ` MACD显示${indicators.macd.trend}；`;
    }

    if (indicators.rsi && indicators.rsi.trend) {
      conclusion += ` RSI显示${indicators.rsi.trend}；`;
    }

    if (indicators.kdj && indicators.kdj.trend) {
      conclusion += ` KDJ显示${indicators.kdj.trend}；`;
    }

    if (indicators.boll && indicators.boll.trend) {
      conclusion += ` BOLL带显示${indicators.boll.trend}；`;
    }

    // 添加成交量信息
    if (indicators.volume && indicators.volume.trend) {
      conclusion += ` 成交量${indicators.volume.trend}；`;
    }

    // 添加新闻分析信息
    if (newsAnalysis) {
      let sentimentText = '';

      switch (newsAnalysis.sentiment) {
        case 'positive':
          sentimentText = '积极';
          break;
        case 'negative':
          sentimentText = '消极';
          break;
        default:
          sentimentText = '中性';
      }

      conclusion += ` 近期相关新闻情感倾向${sentimentText}。`;

      // 添加关键词
      if (newsAnalysis.keywords && newsAnalysis.keywords.length > 0) {
        conclusion += ` 热点关键词: ${newsAnalysis.keywords.slice(0, 3).join('、')}。`;
      }
    }

    // 添加建议
    if (direction === '上涨' && strength !== '微弱') {
      conclusion += ' 建议关注买入机会。';
    } else if (direction === '下跌' && strength !== '微弱') {
      conclusion += ' 建议控制仓位，注意风险。';
    } else {
      conclusion += ' 建议观望，等待明确信号。';
    }

    return conclusion;
  }
}

export default TrendPredictor;  