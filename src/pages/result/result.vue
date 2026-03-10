<template>
  <view class="page">

    <!-- ── 自定义导航栏 ── -->
    <view class="nav-bar" :style="navBarStyle">
      <view class="nav-back" @tap="goBack">
        <text class="nav-back-icon">‹</text>
      </view>
      <text class="nav-title">报价明细</text>
      <view class="nav-placeholder"></view>
    </view>

    <!-- ── 可滚动内容区 ── -->
    <scroll-view class="content" scroll-y>

      <!-- 1. 总价卡片 -->
      <view class="price-card">
        <text class="price-label">预估装修总价</text>
        <view class="price-row">
          <text class="price-currency">¥</text>
          <text class="price-amount">{{ formatAmount(displayTotal) }}</text>
        </view>
        <text class="price-per">综合单价约 {{ formatAmount(data.perSquareMeter) }} 元/㎡</text>
        <view class="price-meta">
          <text class="meta-tag">{{ data.params?.area }}㎡</text>
          <text class="meta-tag">{{ data.roomTypeLabel }}</text>
          <text class="meta-tag">{{ data.styleName }}</text>
          <text class="meta-tag">{{ data.packageName }}</text>
        </view>
      </view>

      <!-- 2. 费用占比 -->
      <view class="card">
        <text class="card-title">费用占比</text>
        <view class="proportion-list">
          <view v-for="p in proportions" :key="p.category" class="proportion-item">
            <view class="proportion-info">
              <view class="proportion-dot" :style="{ background: p.color }"></view>
              <text class="proportion-cat">{{ p.category }}</text>
              <text class="proportion-pct">{{ p.percentage }}%</text>
              <text class="proportion-amt">¥{{ formatAmount(p.subtotal) }}</text>
            </view>
            <view class="proportion-track">
              <view
                class="proportion-fill"
                :style="{ width: p.percentage + '%', background: p.color }"
              ></view>
            </view>
          </view>
        </view>
      </view>

      <!-- 3. 分项明细（可折叠） -->
      <view class="card">
        <text class="card-title">分项明细</text>
        <view v-for="group in groups" :key="group.category" class="group">

          <!-- 分组标题行 -->
          <view class="group-header" @tap="toggleGroup(group.category)">
            <view class="group-header-left">
              <view class="group-dot" :style="{ background: group.color }"></view>
              <text class="group-name">{{ group.category }}</text>
              <text class="group-count">{{ group.items.length }}项</text>
            </view>
            <view class="group-header-right">
              <text class="group-subtotal">¥{{ formatAmount(group.subtotal) }}</text>
              <text class="group-arrow" :class="{ open: !collapsed[group.category] }">›</text>
            </view>
          </view>

          <!-- 折叠内容 -->
          <view class="group-content" :class="{ open: !collapsed[group.category] }">
            <!-- 表头 -->
            <view class="table-row table-header-row">
              <text class="col-name col-head">项目</text>
              <text class="col-qty col-head">数量</text>
              <text class="col-price col-head">单价</text>
              <text class="col-sub col-head">小计</text>
            </view>
            <!-- 数据行 -->
            <view
              v-for="(item, i) in group.items"
              :key="i"
              class="table-row"
              :class="{ 'row-alt': i % 2 === 1 }"
            >
              <text class="col-name">{{ item.name }}</text>
              <text class="col-qty">{{ fmtQty(item) }}</text>
              <text class="col-price">{{ fmtUnitPrice(item) }}</text>
              <text class="col-sub">{{ formatAmount(item.subtotal) }}</text>
            </view>
            <!-- 小计行 -->
            <view class="group-footer">
              <text class="group-footer-label">小计</text>
              <text class="group-footer-value">¥{{ formatAmount(group.subtotal) }}</text>
            </view>
          </view>

        </view>
      </view>

      <!-- 4. 附加费用汇总 -->
      <view class="card fee-summary-card">
        <view class="fee-row">
          <text class="fee-label">管理费</text>
          <text class="fee-value">¥{{ formatAmount(data.managementFee) }}</text>
        </view>
        <view class="fee-divider"></view>
        <view class="fee-row">
          <text class="fee-label">设计费</text>
          <text class="fee-value">¥{{ formatAmount(data.designFee) }}</text>
        </view>
        <view class="fee-divider"></view>
        <view class="fee-row fee-total-row">
          <text class="fee-label fee-total-label">合计</text>
          <text class="fee-value fee-total-value">¥{{ formatAmount(data.total) }}</text>
        </view>
      </view>

      <!-- 5. 声明与有效期 -->
      <view class="disclaimer">
        <text class="disclaimer-icon">📋</text>
        <text class="disclaimer-line">本报价为估算价格，实际费用以现场量房为准</text>
        <text class="disclaimer-line">报价有效期：自生成之日起 30 天</text>
        <text class="disclaimer-line">生成日期：{{ generateDate }}</text>
      </view>

      <view class="bottom-placeholder"></view>

    </scroll-view>

    <!-- ── 底部固定按钮栏 ── -->
    <view class="bottom-bar" :style="bottomBarStyle">
      <button class="btn btn-ghost" @tap="reQuote">重新报价</button>
      <button class="btn btn-primary" @tap="contact">联系我们</button>
      <!-- #ifdef MP-WEIXIN -->
      <button class="btn btn-share" open-type="share">分享</button>
      <!-- #endif -->
      <!-- #ifndef MP-WEIXIN -->
      <button class="btn btn-share" @tap="shareH5">分享</button>
      <!-- #endif -->
    </view>

  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad, onShareAppMessage } from '@dcloudio/uni-app'
import { formatAmount, loadQuoteResult } from '@/utils/utils.js'

// ── 导航栏高度（动态，兼容华为等机型）──────────────
const sysInfo        = uni.getSystemInfoSync()
const statusBarHeight = sysInfo.statusBarHeight          // px
const safeAreaBottom  = sysInfo.safeAreaInsets?.bottom ?? 0 // px
const NAV_TITLE_H     = 44                               // px，标准标题区高度

const navBarStyle = {
  paddingTop: statusBarHeight + 'px',
  height: (statusBarHeight + NAV_TITLE_H) + 'px',
}
const bottomBarStyle = computed(() => ({
  paddingBottom: (safeAreaBottom + 16) + 'px',
}))

// ── 页面数据 ─────────────────────────────────────
const data        = ref({})
const displayTotal = ref(0)  // 动画计数用

onLoad(() => {
  const stored = loadQuoteResult()
  if (stored) {
    data.value = stored
    startCountUp(stored.total)
  }
})

// ── 总价数字从 0 跳到最终值的动画 ────────────────
function startCountUp(target) {
  const DURATION = 1400  // ms
  const FPS      = 60
  const STEPS    = Math.round(DURATION / (1000 / FPS))
  let   step     = 0

  const easeOut = (t) => 1 - Math.pow(1 - t, 3)  // cubic ease-out

  const tick = () => {
    step++
    const progress    = easeOut(step / STEPS)
    displayTotal.value = Math.floor(progress * target)
    if (step < STEPS) {
      setTimeout(tick, 1000 / FPS)
    } else {
      displayTotal.value = target
    }
  }
  tick()
}

// ── 生成日期 ─────────────────────────────────────
const generateDate = computed(() => {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
})

// ── 分类颜色映射 ─────────────────────────────────
const COLORS = {
  '基础施工': '#4a90d9',
  '主材':     '#c9a96e',
  '固定费用': '#7b8fa1',
}

// ── 按大类分组明细（固定费用组追加管理费/设计费）──
const groups = computed(() => {
  if (!data.value.breakdown) return []

  const ORDER = ['基础施工', '主材', '固定费用']
  const map   = {}

  data.value.breakdown.forEach((item) => {
    ;(map[item.category] ??= []).push(item)
  })

  // 将管理费、设计费归入"固定费用"
  if (data.value.managementFee > 0) {
    ;(map['固定费用'] ??= []).push({
      category: '固定费用', name: '管理费',
      area: null, unitPrice: null, subtotal: data.value.managementFee, unit: '',
    })
  }
  if (data.value.designFee > 0) {
    ;(map['固定费用'] ??= []).push({
      category: '固定费用', name: '设计费',
      area: null, unitPrice: null, subtotal: data.value.designFee, unit: '',
    })
  }

  return ORDER
    .filter((cat) => map[cat]?.length)
    .map((cat) => ({
      category: cat,
      items:    map[cat],
      subtotal: map[cat].reduce((s, i) => s + i.subtotal, 0),
      color:    COLORS[cat],
    }))
})

// ── 费用占比（供横向柱状条使用）──────────────────
const proportions = computed(() => {
  const total = data.value.total || 1
  return groups.value.map((g) => ({
    ...g,
    percentage: Math.round((g.subtotal / total) * 100),
  }))
})

// ── 折叠状态（默认全部展开）──────────────────────
const collapsed = ref({ '基础施工': false, '主材': false, '固定费用': false })
function toggleGroup(cat) {
  collapsed.value[cat] = !collapsed.value[cat]
}

// ── 格式化辅助 ───────────────────────────────────
function fmtQty(item) {
  if (item.area === null) return '-'
  if (item.unit === '元/延米') return `${item.area} 延米`
  if (item.unit === '元/套')   return `${item.area} 套`
  return `${item.area} ㎡`
}
function fmtUnitPrice(item) {
  if (item.unitPrice === null) return '-'
  return `${item.unitPrice}${item.unit}`
}

// ── 页面操作 ─────────────────────────────────────
function goBack() {
  uni.navigateBack()
}
function reQuote() {
  uni.redirectTo({ url: '/pages/quote/quote' })
}
function contact() {
  uni.showModal({
    title: '联系我们',
    content: '电话：400-888-8888\n微信：decoration_pro',
    showCancel: true,
    cancelText: '取消',
    confirmText: '拨打电话',
    success(res) {
      if (res.confirm) {
        uni.makePhoneCall({ phoneNumber: '4008888888' })
      }
    },
  })
}
function shareH5() {
  uni.showToast({ title: '请通过浏览器菜单分享', icon: 'none', duration: 2000 })
}

// ── 小程序原生分享配置 ────────────────────────────
onShareAppMessage(() => ({
  title: `装修预算约 ¥${formatAmount(data.value.total)} · ${data.value.roomTypeLabel} ${data.value.styleName}`,
  path:  '/pages/index/index',
}))
</script>

<style scoped>
/* ── 页面骨架 ── */
.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f2f4f8;
}

/* ── 自定义导航栏 ── */
.nav-bar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  background-color: #1a2b4a;
  padding-bottom: 12px;
  box-sizing: border-box;
  flex-shrink: 0;
}
.nav-back {
  width: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.nav-back-icon { font-size: 32px; color: #fff; line-height: 1; }
.nav-title { font-size: 17px; font-weight: 600; color: #fff; }
.nav-placeholder { width: 60px; }

/* ── 可滚动内容 ── */
.content {
  flex: 1;
  height: 0;
}
.bottom-placeholder {
  height: 160rpx;
}

/* ── 总价卡片 ── */
.price-card {
  background: linear-gradient(145deg, #1a2b4a, #243d63);
  margin: 24rpx 24rpx 0;
  border-radius: 24rpx;
  padding: 48rpx 40rpx 40rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 8rpx 32rpx rgba(26,43,74,0.25);
}
.price-label {
  font-size: 26rpx;
  color: rgba(255,255,255,0.6);
  margin-bottom: 16rpx;
}
.price-row {
  display: flex;
  align-items: flex-end;
  gap: 8rpx;
}
.price-currency {
  font-size: 40rpx;
  color: #c9a96e;
  font-weight: bold;
  padding-bottom: 12rpx;
}
.price-amount {
  font-size: 88rpx;
  color: #c9a96e;
  font-weight: 800;
  line-height: 1;
}
.price-per {
  font-size: 24rpx;
  color: rgba(255,255,255,0.45);
  margin-top: 12rpx;
}
.price-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 24rpx;
  justify-content: center;
}
.meta-tag {
  font-size: 22rpx;
  color: rgba(255,255,255,0.55);
  background: rgba(255,255,255,0.1);
  border-radius: 20rpx;
  padding: 6rpx 18rpx;
}

/* ── 通用卡片 ── */
.card {
  background: #fff;
  margin: 24rpx 24rpx 0;
  border-radius: 20rpx;
  padding: 32rpx;
  box-shadow: 0 4rpx 16rpx rgba(26,43,74,0.06);
}
.card-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #1a2b4a;
  display: block;
  margin-bottom: 28rpx;
}

/* ── 占比柱状条 ── */
.proportion-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}
.proportion-item {}
.proportion-info {
  display: flex;
  align-items: center;
  margin-bottom: 10rpx;
  gap: 10rpx;
}
.proportion-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 8rpx;
  flex-shrink: 0;
}
.proportion-cat {
  font-size: 26rpx;
  color: #333;
  flex: 1;
}
.proportion-pct {
  font-size: 24rpx;
  color: #888;
  margin-right: 8rpx;
}
.proportion-amt {
  font-size: 26rpx;
  color: #1a2b4a;
  font-weight: 600;
}
.proportion-track {
  height: 12rpx;
  background: #f0f0f0;
  border-radius: 6rpx;
  overflow: hidden;
}
.proportion-fill {
  height: 100%;
  border-radius: 6rpx;
  transition: width 0.6s ease;
}

/* ── 分组折叠 ── */
.group {
  border-bottom: 1rpx solid #f0f0f0;
}
.group:last-child { border-bottom: none; }
.group-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 0;
}
.group-header-left {
  display: flex;
  align-items: center;
  gap: 12rpx;
}
.group-dot {
  width: 14rpx;
  height: 14rpx;
  border-radius: 7rpx;
}
.group-name {
  font-size: 28rpx;
  font-weight: 700;
  color: #1a2b4a;
}
.group-count {
  font-size: 22rpx;
  color: #aaa;
}
.group-header-right {
  display: flex;
  align-items: center;
  gap: 12rpx;
}
.group-subtotal {
  font-size: 28rpx;
  color: #c9a96e;
  font-weight: 700;
}
.group-arrow {
  font-size: 32rpx;
  color: #aaa;
  display: inline-block;
  transform: rotate(0deg);
  transition: transform 0.25s ease;
  line-height: 1;
}
.group-arrow.open {
  transform: rotate(90deg);
}

/* ── 折叠内容区（max-height 动画）── */
.group-content {
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.3s ease;
}
.group-content.open {
  max-height: 3000rpx;   /* 足够大，实际内容高度远小于此 */
}

/* ── 明细表格 ── */
.table-row {
  display: flex;
  align-items: center;
  padding: 14rpx 0;
}
.table-header-row {
  border-bottom: 1rpx solid #eee;
  padding-bottom: 12rpx;
  margin-bottom: 4rpx;
}
.row-alt {
  background: #fafafa;
}
.col-name  { flex: 2.2; font-size: 24rpx; color: #333; }
.col-qty   { flex: 1.5; font-size: 22rpx; color: #666; text-align: center; }
.col-price { flex: 1.8; font-size: 22rpx; color: #666; text-align: center; }
.col-sub   { flex: 1.5; font-size: 24rpx; color: #1a2b4a; font-weight: 600; text-align: right; }
.col-head  { color: #aaa; font-size: 22rpx; font-weight: normal; }

.group-footer {
  display: flex;
  justify-content: space-between;
  padding: 16rpx 0 8rpx;
  border-top: 1rpx solid #eee;
  margin-top: 4rpx;
}
.group-footer-label { font-size: 24rpx; color: #888; }
.group-footer-value { font-size: 26rpx; color: #1a2b4a; font-weight: 700; }

/* ── 附加费用汇总 ── */
.fee-summary-card {}
.fee-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
}
.fee-divider { height: 1rpx; background: #f0f0f0; }
.fee-label { font-size: 28rpx; color: #666; }
.fee-value { font-size: 28rpx; color: #1a2b4a; font-weight: 600; }
.fee-total-row { margin-top: 4rpx; }
.fee-total-label { font-size: 30rpx; color: #1a2b4a; font-weight: 700; }
.fee-total-value { font-size: 36rpx; color: #c9a96e; font-weight: 800; }

/* ── 声明区 ── */
.disclaimer {
  margin: 24rpx;
  padding: 28rpx 32rpx;
  background: #fff;
  border-radius: 16rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
}
.disclaimer-icon { font-size: 36rpx; margin-bottom: 4rpx; }
.disclaimer-line {
  font-size: 22rpx;
  color: #aaa;
  text-align: center;
  line-height: 1.6;
  display: block;
}

/* ── 底部固定按钮栏 ── */
.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  gap: 16rpx;
  padding: 20rpx 24rpx;
  background: #fff;
  border-top: 1rpx solid #eee;
  box-sizing: border-box;
}
.btn {
  flex: 1;
  height: 88rpx;
  line-height: 88rpx;
  border-radius: 44rpx;
  font-size: 28rpx;
  font-weight: 600;
  border: none;
  text-align: center;
}
.btn-ghost {
  background: #f2f4f8;
  color: #1a2b4a;
}
.btn-primary {
  flex: 1.5;
  background: linear-gradient(135deg, #c9a96e, #e8c98a);
  color: #1a2b4a;
  box-shadow: 0 4rpx 16rpx rgba(201,169,110,0.35);
}
.btn-share {
  background: #1a2b4a;
  color: #fff;
}
</style>
