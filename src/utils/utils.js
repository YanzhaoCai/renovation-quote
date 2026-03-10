/**
 * utils.js
 * 通用工具函数
 */

/**
 * 格式化金额，保留整数并加千分位
 * @param {number} amount
 * @returns {string} 例：123,456
 */
export function formatAmount(amount) {
  return Math.round(amount).toLocaleString('zh-CN');
}

/**
 * 将报价结果存入本地缓存
 * @param {Object} result
 */
export function saveQuoteResult(result) {
  uni.setStorageSync('quoteResult', JSON.stringify(result));
}

/**
 * 从本地缓存读取报价结果
 * @returns {Object|null}
 */
export function loadQuoteResult() {
  const raw = uni.getStorageSync('quoteResult');
  return raw ? JSON.parse(raw) : null;
}

/**
 * 清除报价缓存
 */
export function clearQuoteResult() {
  uni.removeStorageSync('quoteResult');
}
