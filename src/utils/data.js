/**
 * data.js
 * 装修报价数据库：材料单价、套餐配置、户型、风格
 *
 * 价格参考：一二线城市主流装修公司2024年市场均价
 * 档次说明：
 *   economy  - 经济型（国产基础品牌）
 *   comfort  - 舒适型（国产中高品牌 / 合资品牌入门）
 *   luxury   - 豪华型（进口品牌 / 国内高端定制）
 */

// ─────────────────────────────────────────────
// 1. 材料与工程单价表
// ─────────────────────────────────────────────

/**
 * 基础施工
 * 计费单位均为 元/㎡（按建筑面积摊算）
 */
export const BASE_CONSTRUCTION = {
  electricalPlumbing: {
    id: 'electricalPlumbing',
    name: '水电改造',
    unit: '元/㎡',
    remark: '含强弱电、给排水管路改造，按建筑面积计',
    price: { economy: 120, comfort: 180, luxury: 280 },
  },
  wallTreatment: {
    id: 'wallTreatment',
    name: '墙面处理',
    unit: '元/㎡',
    remark: '含基层处理、腻子找平、底漆，按建筑面积计',
    price: { economy: 55, comfort: 85, luxury: 130 },
  },
  floorLeveling: {
    id: 'floorLeveling',
    name: '地面找平',
    unit: '元/㎡',
    remark: '自流平或水泥砂浆找平，按建筑面积计',
    price: { economy: 30, comfort: 45, luxury: 65 },
  },
  waterproofing: {
    id: 'waterproofing',
    name: '防水工程',
    unit: '元/㎡',
    remark: '卫生间/厨房/阳台防水，按建筑面积摊算',
    price: { economy: 25, comfort: 40, luxury: 60 },
  },
  ceiling: {
    id: 'ceiling',
    name: '吊顶',
    unit: '元/㎡',
    remark: '轻钢龙骨石膏板吊顶，按建筑面积摊算',
    price: { economy: 60, comfort: 95, luxury: 160 },
  },
};

/**
 * 主材
 * 计费单位为 元/㎡ 或 元/延米，详见各项 unit 字段
 */
export const MAIN_MATERIALS = {
  floorTile: {
    id: 'floorTile',
    name: '瓷砖/地板',
    unit: '元/㎡',
    remark: '含辅料及人工，按铺贴面积计（约等于建筑面积×0.75）',
    price: { economy: 150, comfort: 280, luxury: 550 },
  },
  cabinet: {
    id: 'cabinet',
    name: '橱柜',
    unit: '元/延米',
    remark: '含地柜+吊柜（标准高度），台面另计',
    price: { economy: 1200, comfort: 2200, luxury: 4500 },
  },
  bathroom: {
    id: 'bathroom',
    name: '卫浴洁具',
    unit: '元/套',
    remark: '含马桶、淋浴花洒、面盆、浴室柜，每套卫生间',
    price: { economy: 3000, comfort: 6000, luxury: 15000 },
  },
  interiorDoor: {
    id: 'interiorDoor',
    name: '室内门',
    unit: '元/套',
    remark: '含门套线、合页、门锁，每扇',
    price: { economy: 1200, comfort: 2200, luxury: 4800 },
  },
  hardware: {
    id: 'hardware',
    name: '五金件',
    unit: '元/㎡',
    remark: '含开关面板、插座、灯具基础配置，按建筑面积计',
    price: { economy: 35, comfort: 65, luxury: 120 },
  },
};

/**
 * 固定费用
 * 拆除/清运为一次性费用（元/㎡），管理费/设计费为比例系数
 */
export const FIXED_COSTS = {
  demolition: {
    id: 'demolition',
    name: '拆除费',
    unit: '元/㎡',
    remark: '原有装修拆除，毛坯房可减免',
    price: { economy: 30, comfort: 30, luxury: 30 },
  },
  garbageRemoval: {
    id: 'garbageRemoval',
    name: '垃圾清运',
    unit: '元/㎡',
    remark: '施工垃圾袋装清运出楼',
    price: { economy: 15, comfort: 20, luxury: 25 },
  },
  managementFeeRate: {
    id: 'managementFeeRate',
    name: '管理费率',
    unit: '比例',
    remark: '按（工程费 + 主材费）的比例收取',
    price: { economy: 0.05, comfort: 0.06, luxury: 0.08 },
  },
  designFeeRate: {
    id: 'designFeeRate',
    name: '设计费率',
    unit: '比例',
    remark: '按总工程费的比例收取；经济型通常免设计费',
    price: { economy: 0, comfort: 0.05, luxury: 0.10 },
  },
};

// ─────────────────────────────────────────────
// 2. 套餐配置
// ─────────────────────────────────────────────

/**
 * 每个套餐包含：
 *   id          - 唯一标识
 *   name        - 套餐名称
 *   tier        - 档次键（对应各单价表的 price.xxx）
 *   refPricePerSqm - 参考综合单价（元/㎡，含施工+主材+管理）
 *   description - 适用场景描述
 *   highlights  - 套餐亮点（3条）
 */
export const PACKAGES = [
  {
    id: 'economy',
    name: '经济型',
    tier: 'economy',
    refPricePerSqm: 800,
    description: '刚需首选，实用为主，控制预算',
    highlights: [
      '国产基础品牌材料，质量达标',
      '标准工艺施工，满足日常居住',
      '免设计费，快速交付',
    ],
  },
  {
    id: 'comfort',
    name: '舒适型',
    tier: 'comfort',
    refPricePerSqm: 1200,
    description: '品质与预算均衡，改善型首选',
    highlights: [
      '中高品牌主材，颜值与耐用兼顾',
      '含软装搭配设计服务',
      '工艺升级，细节更精致',
    ],
  },
  {
    id: 'luxury',
    name: '豪华型',
    tier: 'luxury',
    refPricePerSqm: 2000,
    description: '高端定制，品质生活无妥协',
    highlights: [
      '进口/国内高端品牌主材',
      '全屋定制家具 + 专属设计方案',
      '精工细作，5年工程质保',
    ],
  },
];

// ─────────────────────────────────────────────
// 3. 户型选项
// ─────────────────────────────────────────────

/**
 * 每个户型包含：
 *   id            - 唯一标识
 *   label         - 显示名称
 *   bedrooms      - 卧室数
 *   livingRooms   - 客厅数
 *   bathrooms     - 卫生间数（参考值，用于卫浴洁具数量估算）
 *   kitchens      - 厨房数
 *   cabinetMeters - 橱柜参考延米（地柜+吊柜）
 *   interiorDoors - 室内门参考数量（含卧室、卫生间、厨房）
 */
export const ROOM_TYPES = [
  {
    id: '1b1l',
    label: '1室1厅',
    bedrooms: 1,
    livingRooms: 1,
    bathrooms: 1,
    kitchens: 1,
    cabinetMeters: 4,
    interiorDoors: 2,
  },
  {
    id: '2b1l',
    label: '2室1厅',
    bedrooms: 2,
    livingRooms: 1,
    bathrooms: 1,
    kitchens: 1,
    cabinetMeters: 5,
    interiorDoors: 3,
  },
  {
    id: '2b2l',
    label: '2室2厅',
    bedrooms: 2,
    livingRooms: 2,
    bathrooms: 1,
    kitchens: 1,
    cabinetMeters: 5,
    interiorDoors: 3,
  },
  {
    id: '3b1l',
    label: '3室1厅',
    bedrooms: 3,
    livingRooms: 1,
    bathrooms: 2,
    kitchens: 1,
    cabinetMeters: 6,
    interiorDoors: 5,
  },
  {
    id: '3b2l',
    label: '3室2厅',
    bedrooms: 3,
    livingRooms: 2,
    bathrooms: 2,
    kitchens: 1,
    cabinetMeters: 6,
    interiorDoors: 5,
  },
  {
    id: '4b2l',
    label: '4室2厅',
    bedrooms: 4,
    livingRooms: 2,
    bathrooms: 2,
    kitchens: 1,
    cabinetMeters: 8,
    interiorDoors: 7,
  },
];

// ─────────────────────────────────────────────
// 4. 装修风格
// ─────────────────────────────────────────────

/**
 * 风格溢价系数（priceFactor）：
 *   1.0 = 无溢价（基准）
 *   >1  = 该风格对应工艺/材料复杂度高于均值，总价×系数
 */
export const STYLES = [
  {
    id: 'modern',
    name: '现代简约',
    priceFactor: 1.0,
    description: '线条简洁，色调中性，注重功能性与空间感',
  },
  {
    id: 'nordic',
    name: '北欧风',
    priceFactor: 1.05,
    description: '原木色系，白墙搭配，自然温馨，性价比高',
  },
  {
    id: 'newChinese',
    name: '新中式',
    priceFactor: 1.15,
    description: '传统纹样融入现代空间，定制木作比例较高',
  },
  {
    id: 'lightLuxury',
    name: '轻奢风',
    priceFactor: 1.20,
    description: '金属线条、大理石纹、绒面软装，精致质感',
  },
  {
    id: 'japanese',
    name: '日式风',
    priceFactor: 1.10,
    description: '榻榻米、格栅、原木，极简禅意，收纳为重',
  },
];

// ─────────────────────────────────────────────
// 5. 便捷查询辅助
// ─────────────────────────────────────────────

/** 根据套餐 ID 获取套餐对象 */
export function getPackageById(id) {
  return PACKAGES.find((p) => p.id === id) ?? null;
}

/** 根据户型 ID 获取户型对象 */
export function getRoomTypeById(id) {
  return ROOM_TYPES.find((r) => r.id === id) ?? null;
}

/** 根据风格 ID 获取风格对象 */
export function getStyleById(id) {
  return STYLES.find((s) => s.id === id) ?? null;
}
