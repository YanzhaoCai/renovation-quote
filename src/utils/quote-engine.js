/**
 * quote-engine.js
 * 报价计算引擎（纯计算，无 UI 依赖）
 *
 * 计费逻辑：
 *   1. 按面积换算规则拆分各子面积
 *   2. 风格溢价系数（priceFactor）仅作用于施工费和主材费
 *   3. 管理费 = (施工费 + 主材费) × managementFeeRate
 *   4. 设计费 = (施工费 + 主材费 + 固定费用 + 管理费) × designFeeRate
 *   5. 总价 = 施工费 + 主材费 + 固定费用 + 管理费 + 设计费
 */

import {
  BASE_CONSTRUCTION,
  MAIN_MATERIALS,
  FIXED_COSTS,
  getRoomTypeById,
  getStyleById,
} from './data.js'

// ─────────────────────────────────────────────
// 面积换算系数
// ─────────────────────────────────────────────
const AREA_RATIO = {
  floor: 0.9,     // 地面面积
  ceiling: 0.3,   // 吊顶面积
  kitchen: 0.1,   // 厨房面积（单间）
  bathroom: 0.08, // 卫生间面积（单间）
}

/**
 * 计算报价
 *
 * @param {Object} params
 * @param {number}  params.area          - 建筑面积（㎡）
 * @param {string}  params.roomType      - 户型 ID（见 data.js ROOM_TYPES）
 * @param {string}  params.style         - 风格 ID（见 data.js STYLES）
 * @param {string}  params.grade         - 档次：economy | comfort | luxury
 * @param {Object}  [params.customOptions] - 可选自定义选材，key 为材料 id，value 为档次覆盖
 *                                          例：{ floorTile: 'luxury', cabinet: 'economy' }
 *
 * @returns {{ total, breakdown, perSquareMeter, managementFee, designFee } | null}
 */
export function calculateQuote({ area, roomType: roomTypeId, style: styleId, grade, customOptions = {} }) {
  const roomType = getRoomTypeById(roomTypeId)
  const style    = getStyleById(styleId)

  if (!roomType || !style || !area || area <= 0) return null

  const priceFactor = style.priceFactor

  // ── 子面积 ──────────────────────────────────
  const floorArea    = round(area * AREA_RATIO.floor)
  const ceilingArea  = round(area * AREA_RATIO.ceiling)
  const kitchenArea  = round(area * AREA_RATIO.kitchen)
  const bathroomArea = round(area * AREA_RATIO.bathroom * roomType.bathrooms)
  const wetArea      = round(kitchenArea + bathroomArea)  // 防水总面积

  // 获取某项的实际档次（支持 customOptions 覆盖）
  const tierOf = (id) => customOptions[id] ?? grade

  const breakdown = []

  // ── 基础施工 ─────────────────────────────────

  // 水电改造：按建筑面积
  breakdown.push(makeItem(
    '基础施工', BASE_CONSTRUCTION.electricalPlumbing,
    area, area, tierOf('electricalPlumbing'), priceFactor,
  ))

  // 墙面处理：按建筑面积
  breakdown.push(makeItem(
    '基础施工', BASE_CONSTRUCTION.wallTreatment,
    area, area, tierOf('wallTreatment'), priceFactor,
  ))

  // 地面找平：按地面面积
  breakdown.push(makeItem(
    '基础施工', BASE_CONSTRUCTION.floorLeveling,
    floorArea, area, tierOf('floorLeveling'), priceFactor,
  ))

  // 防水工程：厨房 + 全部卫生间
  breakdown.push(makeItem(
    '基础施工', BASE_CONSTRUCTION.waterproofing,
    wetArea, area, tierOf('waterproofing'), priceFactor,
  ))

  // 吊顶：按吊顶面积
  breakdown.push(makeItem(
    '基础施工', BASE_CONSTRUCTION.ceiling,
    ceilingArea, area, tierOf('ceiling'), priceFactor,
  ))

  // ── 主材 ────────────────────────────────────

  // 瓷砖/地板：按地面面积
  breakdown.push(makeItem(
    '主材', MAIN_MATERIALS.floorTile,
    floorArea, area, tierOf('floorTile'), priceFactor,
  ))

  // 橱柜：按延米（数量字段复用 area 位置）
  breakdown.push(makeItem(
    '主材', MAIN_MATERIALS.cabinet,
    roomType.cabinetMeters, area, tierOf('cabinet'), priceFactor,
  ))

  // 卫浴洁具：按卫生间数量
  breakdown.push(makeItem(
    '主材', MAIN_MATERIALS.bathroom,
    roomType.bathrooms, area, tierOf('bathroom'), priceFactor,
  ))

  // 室内门：按数量
  breakdown.push(makeItem(
    '主材', MAIN_MATERIALS.interiorDoor,
    roomType.interiorDoors, area, tierOf('interiorDoor'), priceFactor,
  ))

  // 五金件：按建筑面积
  breakdown.push(makeItem(
    '主材', MAIN_MATERIALS.hardware,
    area, area, tierOf('hardware'), priceFactor,
  ))

  // ── 费用汇总 ─────────────────────────────────

  // 施工 + 主材合计（管理费的计费基数）
  const constructionTotal = breakdown.reduce((s, item) => s + item.subtotal, 0)

  // 垃圾清运（固定费用，不参与管理费计算）
  const gc = FIXED_COSTS.garbageRemoval
  const garbageFee = round(area * gc.price[grade])
  breakdown.push({
    category: '固定费用',
    name: gc.name,
    area,
    unitPrice: gc.price[grade],
    subtotal: garbageFee,
    unit: gc.unit,
  })

  // 管理费 = 施工费 + 主材费（不含固定费用）× 费率
  const managementFeeRate = FIXED_COSTS.managementFeeRate.price[grade]
  const managementFee = round(constructionTotal * managementFeeRate)

  // 设计费 = (施工+主材+固定+管理费) × 费率
  const designFeeRate = FIXED_COSTS.designFeeRate.price[grade]
  const subtotalBeforeDesign = constructionTotal + garbageFee + managementFee
  const designFee = round(subtotalBeforeDesign * designFeeRate)

  const total = subtotalBeforeDesign + designFee

  return {
    total,
    breakdown,
    perSquareMeter: round(total / area),
    managementFee,
    designFee,
  }
}

// ─────────────────────────────────────────────
// 内部工具函数
// ─────────────────────────────────────────────

/**
 * 构造一条明细
 * @param {string} category    - 分类名
 * @param {Object} item        - data.js 中的材料项
 * @param {number} quantity    - 计费数量（面积或数量）
 * @param {number} buildingArea - 建筑面积（用于备注展示）
 * @param {string} tier        - 档次
 * @param {number} priceFactor - 风格溢价系数
 */
function makeItem(category, item, quantity, buildingArea, tier, priceFactor) {
  const unitPrice = item.price[tier]
  const subtotal  = round(quantity * unitPrice * priceFactor)
  return {
    category,
    name: item.name,
    area: quantity,         // 对于橱柜/洁具/门，此字段代表数量
    unitPrice,
    subtotal,
    unit: item.unit,
  }
}

/** 向下取整（金额不显示小数） */
function round(n) {
  return Math.floor(n)
}
