/**
 * 技术指标计算模块
 * 负责计算各种股票技术指标
 */

const { SMA, EMA, MACD, RSI, BollingerBands, KDJ, OBV } = require('technicalindicators');

class TechnicalIndicators {
  /**
   * 计算布林带指标(BOLL)
   * @param {Array} prices - 价格数据数组
   * @param {number} period - 周期
   * @param {number} stdDev - 标准差倍数
   * @returns {Object} 布林带指标数据
   */
  calculateBOLL(prices, period = 20, stdDev = 2) {
    const input = {
      period,
      values: prices.map(p => p.close),
      stdDev
    };
    
    const result = BollingerBands.calculate(input);
    
    // 获取最新的布林带数据
    const latestBOLL = result[result.length - 1] || {};
    
    return {
      middle: latestBOLL.middle,
      upper: latestBOLL.upper,
      lower: latestBOLL.lower,
      bandwidth: latestBOLL.upper && latestBOLL.lower ? 
        (latestBOLL.upper - latestBOLL.lower) / latestBOLL.middle : null,
      trend: this._determineBOLLTrend(result)
    };
  }

  /**
   * 计算指数移动平均线(EMA)
   * @param {Array} prices - 价格数据数组
   * @param {Array} periods - EMA周期数组
   * @returns {Object} EMA指标数据
   */
  calculateEMA(prices, periods = [9, 21]) {
    const closePrices = prices.map(p => p.close);
    
    const result = {};
    
    for (const period of periods) {
      const input = {
        values: closePrices,
        period
      };
      
      const emaValues = EMA.calculate(input);
      result[`ema${period}`] = emaValues[emaValues.length - 1];
    }
    
    // 添加趋势判断
    if (result.ema9 && result.ema21) {
      result.trend = result.ema9 > result.ema21 ? '上升' : '下降';
    }
    
    return result;
  }

  /**
   * 计算抛物线转向指标(SAR)
   * @param {Array} prices - 价格数据数组
   * @param {number} step - 步长
   * @param {number} max - 最大值
   * @returns {Object} SAR指标数据
   */
  calculateSAR(prices, step = 0.02, max = 0.2) {
    // 由于technicalindicators库没有直接提供SAR，这里手动实现
    const highs = prices.map(p => p.high);
    const lows = prices.map(p => p.low);
    
    // 简化版SAR计算
    let isUptrend = prices[0].close > prices[1].close;
    let sar = isUptrend ? Math.min(...lows.slice(0, 2)) : Math.max(...highs.slice(0, 2));
    let extremePoint = isUptrend ? Math.max(...highs.slice(0, 2)) : Math.min(...lows.slice(0, 2));
    let accelerationFactor = step;
    
    const sarValues = [];
    
    for (let i = 2; i < prices.length; i++) {
      sarValues.push(sar);
      
      // 更新SAR值
      sar = sar + accelerationFactor * (extremePoint - sar);
      
      // 检查趋势是否改变
      if (isUptrend) {
        if (prices[i].low < sar) {
          isUptrend = false;
          sar = extremePoint;
          extremePoint = prices[i].low;
          accelerationFactor = step;
        } else {
          if (prices[i].high > extremePoint) {
            extremePoint = prices[i].high;
            accelerationFactor = Math.min(accelerationFactor + step, max);
          }
        }
      } else {
        if (prices[i].high > sar) {
          isUptrend = true;
          sar = extremePoint;
          extremePoint = prices[i].high;
          accelerationFactor = step;
        } else {
          if (prices[i].low < extremePoint) {
            extremePoint = prices[i].low;
            accelerationFactor = Math.min(accelerationFactor + step, max);
          }
        }
      }
    }
    
    sarValues.push(sar); // 添加最新的SAR值
    
    return {
      sar: sarValues[sarValues.length - 1],
      trend: isUptrend ? '上升' : '下降',
      values: sarValues.slice(-5) // 返回最近5个值
    };
  }

  /**
   * 计算MACD指标
   * @param {Array} prices - 价格数据数组
   * @param {number} fastPeriod - 快线周期
   * @param {number} slowPeriod - 慢线周期
   * @param {number} signalPeriod - 信号线周期
   * @returns {Object} MACD指标数据
   */
  calculateMACD(prices, fastPeriod = 9, slowPeriod = 21, signalPeriod = 7) {
    const input = {
      values: prices.map(p => p.close),
      fastPeriod,
      slowPeriod,
      signalPeriod,
      SimpleMAOscillator: false,
      SimpleMASignal: false
    };
    
    const result = MACD.calculate(input);
    const latestMACD = result[result.length - 1] || {};
    
    return {
      macd: latestMACD.MACD,
      signal: latestMACD.signal,
      histogram: latestMACD.histogram,
      trend: this._determineMACDTrend(result)
    };
  }

  /**
   * 计算能量潮指标(OBV)
   * @param {Array} prices - 价格数据数组
   * @returns {Object} OBV指标数据
   */
  calculateOBV(prices) {
    const input = {
      close: prices.map(p => p.close),
      volume: prices.map(p => p.volume)
    };
    
    const result = OBV.calculate(input);
    
    // 获取最近几个OBV值来判断趋势
    const recentOBV = result.slice(-5);
    
    return {
      obv: result[result.length - 1],
      trend: this._determineOBVTrend(recentOBV)
    };
  }

  // /**
  //  * 计算KDJ指标
  //  * @param {Array} prices - 价格数据数组
  //  * @param {number} period - 周期
  //  * @param {number} signalPeriod - 信号周期
  //  * @returns {Object} KDJ指标数据
  //  */
  // calculateKDJ(prices, period = 9, signalPeriod = 3) {
  //   const input = {
  //     high: prices.map(p => p.high),
  //     low: prices.map(p => p.low),
  //     close: prices.map(p => p.close),
  //     period,
  //     signalPeriod
  //   };
    
  //   const result = KDJ.calculate(input);
  //   const latestKDJ = result[result.length - 1] || {};
    
  //   return {
  //     k: latestKDJ.k,
  //     d: latestKDJ.d,
  //     j: latestKDJ.j,
  //     trend: this._determineKDJTrend(latestKDJ)
  //   };
  // }

  /**
   * 计算成交量指标
   * @param {Array} prices - 价格数据数组
   * @param {number} period - 周期
   * @returns {Object} 成交量指标数据
   */
  calculateVolume(prices, period = 5) {
    const volumes = prices.map(p => p.volume);
    
    // 计算平均成交量
    const avgVolume = volumes.slice(0, period).reduce((sum, vol) => sum + vol, 0) / period;
    
    // 计算成交量变化率
    const volumeChange = volumes[0] / avgVolume - 1;
    
    return {
      current: volumes[0],
      average: avgVolume,
      change: volumeChange,
      trend: volumeChange > 0.1 ? '放量' : (volumeChange < -0.1 ? '缩量' : '平稳')
    };
  }

  /**
   * 判断布林带趋势
   * @private
   */
  _determineBOLLTrend(bollData) {
    if (!bollData || bollData.length < 2) return '未知';
    
    const latest = bollData[bollData.length - 1];
    const previous = bollData[bollData.length - 2];
    
    if (!latest || !previous) return '未知';
    
    // 价格位于布林带上方且带宽扩大，看涨
    if (latest.upper > previous.upper && latest.lower < previous.lower) {
      return '震荡加剧';
    }
    
    // 价格突破上轨，看涨
    if (latest.close > latest.upper) {
      return '强势上涨';
    }
    
    // 价格突破下轨，看跌
    if (latest.close < latest.lower) {
      return '强势下跌';
    }
    
    // 价格位于中轨上方，偏多
    if (latest.close > latest.middle) {
      return '偏多';
    }
    
    // 价格位于中轨下方，偏空
    return '偏空';
  }

  /**
   * 判断MACD趋势
   * @private
   */
  _determineMACDTrend(macdData) {
    if (!macdData || macdData.length < 2) return '未知';
    
    const latest = macdData[macdData.length - 1];
    const previous = macdData[macdData.length - 2];
    
    if (!latest || !previous) return '未知';
    
    // MACD金叉（MACD线上穿信号线）
    if (previous.MACD < previous.signal && latest.MACD > latest.signal) {
      return '金叉看涨';
    }
    
    // MACD死叉（MACD线下穿信号线）
    if (previous.MACD > previous.signal && latest.MACD < latest.signal) {
      return '死叉看跌';
    }
    
    // MACD柱状图由负变正
    if (previous.histogram < 0 && latest.histogram > 0) {
      return '转多';
    }
    
    // MACD柱状图由正变负
    if (previous.histogram > 0 && latest.histogram < 0) {
      return '转空';
    }
    
    // MACD在零轴上方且柱状图扩大
    if (latest.MACD > 0 && latest.histogram > previous.histogram) {
      return '多头加强';
    }
    
    // MACD在零轴下方且柱状图扩大（负值变得更负）
    if (latest.MACD < 0 && latest.histogram < previous.histogram) {
      return '空头加强';
    }
    
    return latest.MACD > 0 ? '偏多' : '偏空';
  }

  /**
   * 判断OBV趋势
   * @private
   */
  _determineOBVTrend(obvValues) {
    if (!obvValues || obvValues.length < 3) return '未知';
    
    // 计算OBV的简单线性回归斜率
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;
    
    for (let i = 0; i < obvValues.length; i++) {
      sumX += i;
      sumY += obvValues[i];
      sumXY += i * obvValues[i];
      sumX2 += i * i;
    }
    
    const n = obvValues.length;
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    
    if (slope > 0.5) return '强势上涨';
    if (slope > 0) return '温和上涨';
    if (slope > -0.5) return '温和下跌';
    return '强势下跌';
  }

  /**
   * 判断KDJ趋势
   * @private
   */
  _determineKDJTrend(kdj) {
    if (!kdj || !kdj.k || !kdj.d) return '未知';
    
    // KDJ金叉（K线上穿D线）
    if (kdj.k > kdj.d) {
      // 同时J值大于80，超买区域
      if (kdj.j > 80) {
        return '超买';
      }
      return '金叉看涨';
    }
    
    // KDJ死叉（K线下穿D线）
    if (kdj.k < kdj.d) {
      // 同时J值小于20，超卖区域
      if (kdj.j < 20) {
        return '超卖';
      }
      return '死叉看跌';
    }
    
    return '中性';
  }
}

module.exports = TechnicalIndicators;