<template>
  <view class="page">

    <!-- ── 顶部：进度条（自定义导航栏，padding-top 动态设为 statusBarHeight）── -->
    <view class="header" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="progress-track">
        <view class="progress-fill" :style="{ width: progressWidth }"></view>
      </view>
      <view class="step-labels">
        <text
          v-for="(label, i) in STEP_LABELS"
          :key="i"
          class="step-label-item"
          :class="{ active: i + 1 === currentStep, done: i + 1 < currentStep }"
        >{{ label }}</text>
      </view>
    </view>

    <!-- ── 内容区（可滚动，key 触发动画）── -->
    <scroll-view class="content" scroll-y>
      <view :key="currentStep" :class="['step-content', animClass]">

        <!-- 步骤 1：基础信息 -->
        <view v-if="currentStep === 1">
          <text class="section-title">房屋面积</text>
          <view class="input-wrap">
            <input
              class="area-input"
              type="digit"
              v-model="form.area"
              placeholder="请输入建筑面积"
              placeholder-class="placeholder"
            />
            <text class="input-unit">㎡</text>
          </view>

          <text class="section-title mt">户型</text>
          <view class="card-grid">
            <view
              v-for="rt in ROOM_TYPES"
              :key="rt.id"
              class="room-card"
              :class="{ selected: form.roomType === rt.id }"
              @tap="form.roomType = rt.id"
            >
              <text class="room-label">{{ rt.label }}</text>
              <text class="room-sub">{{ rt.bathrooms }}卫 · {{ rt.kitchens }}厨</text>
            </view>
          </view>
        </view>

        <!-- 步骤 2：装修风格 -->
        <view v-if="currentStep === 2">
          <text class="section-title">装修风格</text>
          <view class="style-list">
            <view
              v-for="s in STYLES"
              :key="s.id"
              class="style-card"
              :class="{ selected: form.style === s.id }"
              @tap="form.style = s.id"
            >
              <view class="style-card-inner">
                <view class="style-check" :class="{ checked: form.style === s.id }">
                  <text v-if="form.style === s.id" class="style-check-icon">✓</text>
                </view>
                <view class="style-info">
                  <text class="style-name">{{ s.name }}</text>
                  <text class="style-desc">{{ s.description }}</text>
                  <text class="style-factor" :class="{ base: s.priceFactor === 1.0 }">
                    {{ s.priceFactor === 1.0 ? '基准价格' : `价格系数 ×${s.priceFactor.toFixed(2)}` }}
                  </text>
                </view>
              </view>
            </view>
          </view>
        </view>

        <!-- 步骤 3：档次选择 -->
        <view v-if="currentStep === 3">
          <text class="section-title">装修档次</text>
          <view class="grade-list">
            <view
              v-for="pkg in PACKAGES"
              :key="pkg.id"
              class="grade-card"
              :class="{ selected: form.grade === pkg.id }"
              @tap="form.grade = pkg.id"
            >
              <view class="grade-top">
                <view class="grade-name-wrap">
                  <text class="grade-name">{{ pkg.name }}</text>
                  <view class="grade-badge" v-if="pkg.id === 'comfort'">
                    <text class="grade-badge-text">热门</text>
                  </view>
                </view>
                <text class="grade-price">约 {{ pkg.refPricePerSqm }} 元/㎡</text>
              </view>
              <text class="grade-desc">{{ pkg.description }}</text>
              <view class="grade-divider"></view>
              <view class="grade-highlights">
                <text v-for="(h, i) in pkg.highlights" :key="i" class="highlight-item">· {{ h }}</text>
              </view>
            </view>
          </view>
        </view>

        <!-- 步骤 4：确认提交 -->
        <view v-if="currentStep === 4">
          <text class="section-title">确认报价信息</text>
          <view class="summary-card">
            <view class="summary-row">
              <text class="summary-label">房屋面积</text>
              <text class="summary-value">{{ form.area }} ㎡</text>
            </view>
            <view class="summary-divider"></view>
            <view class="summary-row">
              <text class="summary-label">户型</text>
              <text class="summary-value">{{ selectedRoomType?.label ?? '-' }}</text>
            </view>
            <view class="summary-divider"></view>
            <view class="summary-row">
              <text class="summary-label">装修风格</text>
              <text class="summary-value">{{ selectedStyle?.name ?? '-' }}</text>
            </view>
            <view class="summary-divider"></view>
            <view class="summary-row">
              <text class="summary-label">装修档次</text>
              <text class="summary-value">{{ selectedPackage?.name ?? '-' }}</text>
            </view>
          </view>

          <view class="price-card" v-if="finalQuote">
            <text class="price-hint">预估总价</text>
            <view class="price-row">
              <text class="price-currency">¥</text>
              <text class="price-amount">{{ formatAmount(finalQuote.total) }}</text>
            </view>
            <text class="price-per">约 {{ formatAmount(finalQuote.perSquareMeter) }} 元/㎡</text>
            <view class="price-fee-row">
              <text class="fee-item">管理费 ¥{{ formatAmount(finalQuote.managementFee) }}</text>
              <text class="fee-sep">·</text>
              <text class="fee-item">设计费 ¥{{ formatAmount(finalQuote.designFee) }}</text>
            </view>
          </view>

          <button class="submit-btn" @tap="submit">获取详细报价</button>
        </view>

      </view>
    </scroll-view>

    <!-- ── 底部浮动：实时预估价格 ── -->
    <view class="float-price-bar" v-if="floatPrice && currentStep < 4">
      <view class="float-price-inner">
        <text class="float-price-label">参考价格</text>
        <view class="float-price-range">
          <text class="float-price-value">¥ {{ formatAmount(floatPrice.min) }}</text>
          <text class="float-price-sep"> ~ </text>
          <text class="float-price-value">¥ {{ formatAmount(floatPrice.max) }}</text>
        </view>
      </view>
      <text class="float-price-tip">基于当前面积估算，选完档次后精确计算</text>
    </view>

    <!-- ── 底部：导航按钮 ── -->
    <view class="nav-bar">
      <button
        class="nav-btn prev-btn"
        :class="{ invisible: currentStep === 1 }"
        @tap="prev"
      >上一步</button>
      <button
        v-if="currentStep < TOTAL_STEPS"
        class="nav-btn next-btn"
        @tap="next"
      >下一步</button>
    </view>

  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ROOM_TYPES, STYLES, PACKAGES, getRoomTypeById, getStyleById, getPackageById } from '@/utils/data.js'
import { calculateQuote } from '@/utils/quote-engine.js'
import { formatAmount, saveQuoteResult } from '@/utils/utils.js'

// 动态获取状态栏高度，兼容华为等非标准机型
const { statusBarHeight } = uni.getSystemInfoSync()

const TOTAL_STEPS  = 4
const STEP_LABELS  = ['基础信息', '装修风格', '档次选择', '确认报价']

const form = ref({ area: '', roomType: '', style: '', grade: '' })
const currentStep = ref(1)
const direction   = ref('forward')  // 'forward' | 'backward'

const animClass    = computed(() => direction.value === 'forward' ? 'slide-in-right' : 'slide-in-left')
const progressWidth = computed(() => `${(currentStep.value / TOTAL_STEPS) * 100}%`)

// 当前选中对象
const selectedRoomType = computed(() => getRoomTypeById(form.value.roomType))
const selectedStyle    = computed(() => getStyleById(form.value.style))
const selectedPackage  = computed(() => getPackageById(form.value.grade))

// 步骤4精确报价
const finalQuote = computed(() => {
  if (currentStep.value !== 4) return null
  const area = parseFloat(form.value.area)
  if (!area || !form.value.roomType || !form.value.style || !form.value.grade) return null
  return calculateQuote({ area, roomType: form.value.roomType, style: form.value.style, grade: form.value.grade })
})

// 底部浮动条：用 economy 和 luxury 算出价格区间
const floatPrice = computed(() => {
  const area = parseFloat(form.value.area)
  if (!area || area <= 0) return null
  const roomType = form.value.roomType || '2b2l'
  const style    = form.value.style    || 'modern'
  const low  = calculateQuote({ area, roomType, style, grade: 'economy' })
  const high = calculateQuote({ area, roomType, style, grade: 'luxury'  })
  if (!low || !high) return null
  return { min: low.total, max: high.total }
})

// 步骤验证
function validate() {
  const step = currentStep.value
  if (step === 1) {
    const area = parseFloat(form.value.area)
    if (!area || area <= 0 || area > 1000) {
      uni.showToast({ title: '请输入合法面积（1-1000㎡）', icon: 'none', duration: 2000 })
      return false
    }
    if (!form.value.roomType) {
      uni.showToast({ title: '请选择户型', icon: 'none', duration: 2000 })
      return false
    }
  }
  if (step === 2 && !form.value.style) {
    uni.showToast({ title: '请选择装修风格', icon: 'none', duration: 2000 })
    return false
  }
  if (step === 3 && !form.value.grade) {
    uni.showToast({ title: '请选择装修档次', icon: 'none', duration: 2000 })
    return false
  }
  return true
}

function next() {
  if (!validate()) return
  direction.value = 'forward'
  currentStep.value++
}

function prev() {
  if (currentStep.value <= 1) return
  direction.value = 'backward'
  currentStep.value--
}

function submit() {
  if (!finalQuote.value) {
    uni.showToast({ title: '报价计算失败，请检查输入', icon: 'none' })
    return
  }
  saveQuoteResult({
    ...finalQuote.value,
    params: { ...form.value },
    roomTypeLabel: selectedRoomType.value?.label,
    styleName:     selectedStyle.value?.name,
    packageName:   selectedPackage.value?.name,
  })
  uni.navigateTo({ url: '/pages/result/result' })
}
</script>

<style scoped>
/* ── 动画 ── */
@keyframes slideInRight {
  from { opacity: 0; transform: translateX(48rpx); }
  to   { opacity: 1; transform: translateX(0); }
}
@keyframes slideInLeft {
  from { opacity: 0; transform: translateX(-48rpx); }
  to   { opacity: 1; transform: translateX(0); }
}
.slide-in-right { animation: slideInRight 0.28s ease; }
.slide-in-left  { animation: slideInLeft  0.28s ease; }

/* ── 页面骨架 ── */
.page {
  display: flex;
  flex-direction: column;
  height: 100vh;            /* 固定高度，让 flex:1 在小程序中生效 */
  background-color: #1a2b4a;
  box-sizing: border-box;
}

/* ── 顶部进度条 ── */
.header {
  padding: 36rpx 40rpx 24rpx;
  flex-shrink: 0;           /* 防止 flex 布局下被压缩 */
}
/* padding-top 由 JS statusBarHeight 动态注入，此处无需条件编译 */
.progress-track {
  height: 8rpx;
  background: rgba(255,255,255,0.15);
  border-radius: 4rpx;
  overflow: hidden;
  margin-bottom: 20rpx;
}
.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #c9a96e, #e8c98a);
  border-radius: 4rpx;
  transition: width 0.35s ease;
}
.step-labels {
  display: flex;
  justify-content: space-between;
}
.step-label-item {
  font-size: 22rpx;
  color: rgba(255,255,255,0.35);
  flex: 1;
  text-align: center;
}
.step-label-item.active {
  color: #c9a96e;
  font-weight: 700;
}
.step-label-item.done {
  color: rgba(201,169,110,0.55);
}

/* ── 内容区 ── */
.content {
  flex: 1;
  height: 0;                /* 配合 flex:1，让小程序 scroll-view 正确获得高度 */
  background-color: #f2f4f8;
  border-radius: 40rpx 40rpx 0 0;
  overflow: hidden;
}
.step-content {
  /* 底部留出：nav-bar(136rpx) + float-bar(~80rpx) + safe-area + 余量 */
  padding: 48rpx 32rpx calc(260rpx + env(safe-area-inset-bottom));
}
.section-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #1a2b4a;
  margin-bottom: 24rpx;
  display: block;
}
.section-title.mt {
  margin-top: 48rpx;
}

/* ── 面积输入 ── */
.input-wrap {
  display: flex;
  align-items: center;
  background: #fff;
  border-radius: 20rpx;
  padding: 28rpx 32rpx;     /* 用 padding 撑高度，不固定 height，小程序兼容 */
  box-sizing: border-box;
  box-shadow: 0 4rpx 20rpx rgba(26,43,74,0.08);
}
.area-input {
  flex: 1;
  font-size: 40rpx;
  color: #1a2b4a;
  font-weight: 600;
  height: 56rpx;            /* 小程序 input 需显式声明高度 */
  line-height: 56rpx;       /* 与 height 一致，防止文字垂直裁切 */
}
.placeholder { color: #bbb; font-weight: normal; }
.input-unit {
  font-size: 28rpx;
  color: #888;
  margin-left: 16rpx;
  line-height: 56rpx;
}

/* ── 户型卡片（2列，兼容小程序，不用 gap）── */
.card-grid {
  display: flex;
  flex-wrap: wrap;
}
.room-card {
  width: 48%;               /* 两列，各 48% */
  margin-right: 4%;         /* 右侧间距 */
  margin-bottom: 20rpx;
  box-sizing: border-box;
  background: #fff;
  border-radius: 16rpx;
  padding: 28rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  border: 3rpx solid transparent;
  box-shadow: 0 4rpx 16rpx rgba(26,43,74,0.06);
}
/* 每行第2个（偶数位）去掉右 margin */
.room-card:nth-child(2n) {
  margin-right: 0;
}
.room-card.selected {
  border-color: #c9a96e;
  background: #fffbf4;
}
.room-label {
  font-size: 26rpx;
  font-weight: 700;
  color: #1a2b4a;
}
.room-card.selected .room-label { color: #c9a96e; }
.room-sub {
  font-size: 20rpx;
  color: #aaa;
  margin-top: 8rpx;
}

/* ── 风格卡片 ── */
.style-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}
.style-card {
  background: #fff;
  border-radius: 20rpx;
  border: 3rpx solid transparent;
  box-shadow: 0 4rpx 16rpx rgba(26,43,74,0.06);
}
.style-card.selected { border-color: #c9a96e; background: #fffbf4; }
.style-card-inner {
  display: flex;
  align-items: center;
  padding: 28rpx 32rpx;
  gap: 24rpx;
}
.style-check {
  width: 44rpx;
  height: 44rpx;
  border-radius: 22rpx;
  border: 2rpx solid #ddd;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.style-check.checked { background: #c9a96e; border-color: #c9a96e; }
.style-check-icon { font-size: 26rpx; color: #fff; font-weight: bold; }
.style-info { flex: 1; }
.style-name {
  font-size: 30rpx;
  font-weight: 700;
  color: #1a2b4a;
  display: block;
  margin-bottom: 8rpx;
}
.style-desc {
  font-size: 24rpx;
  color: #666;
  line-height: 1.5;
  display: block;
}
.style-factor {
  font-size: 22rpx;
  color: #c9a96e;
  margin-top: 8rpx;
  display: block;
}
.style-factor.base { color: #aaa; }

/* ── 档次卡片 ── */
.grade-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}
.grade-card {
  background: #fff;
  border-radius: 20rpx;
  padding: 32rpx;
  border: 3rpx solid transparent;
  box-shadow: 0 4rpx 16rpx rgba(26,43,74,0.06);
}
.grade-card.selected { border-color: #c9a96e; background: #fffbf4; }
.grade-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12rpx;
}
.grade-name-wrap {
  display: flex;
  align-items: center;  /* "舒适型"与"热门"标签整行垂直对齐 */
  gap: 16rpx;
}
.grade-name {
  font-size: 32rpx;
  font-weight: 700;
  color: #1a2b4a;
  line-height: 1;
}
.grade-card.selected .grade-name { color: #c9a96e; }
.grade-badge {
  display: inline-flex;     /* 让标签成为独立 flex 容器 */
  align-items: center;      /* 文字在色块内垂直居中 */
  justify-content: center;  /* 文字在色块内水平居中 */
  background: #c9a96e;
  border-radius: 8rpx;
  padding: 6rpx 14rpx;      /* 上下对称，不依赖 line-height 撑高 */
}
.grade-badge-text {
  font-size: 20rpx;
  color: #fff;
  font-weight: 600;
  line-height: 1;           /* 去掉继承行高，避免撑开色块 */
}
.grade-price { font-size: 26rpx; color: #c9a96e; font-weight: 600; }
.grade-desc {
  font-size: 26rpx;
  color: #666;
  display: block;
  margin-bottom: 20rpx;
}
.grade-divider { height: 1rpx; background: #f0f0f0; margin-bottom: 20rpx; }
.grade-highlights { display: flex; flex-direction: column; gap: 10rpx; }
.highlight-item { font-size: 24rpx; color: #888; line-height: 1.5; }
.grade-card.selected .highlight-item { color: #7a6040; }

/* ── 步骤4：汇总卡片 ── */
.summary-card {
  background: #fff;
  border-radius: 20rpx;
  padding: 8rpx 32rpx;
  box-shadow: 0 4rpx 16rpx rgba(26,43,74,0.06);
  margin-bottom: 24rpx;
}
.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 0;
}
.summary-divider { height: 1rpx; background: #f0f0f0; }
.summary-label { font-size: 28rpx; color: #888; }
.summary-value { font-size: 28rpx; color: #1a2b4a; font-weight: 600; }

/* ── 步骤4：价格卡片 ── */
.price-card {
  background: #1a2b4a;
  border-radius: 20rpx;
  padding: 40rpx 32rpx;
  margin-bottom: 40rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.price-hint { font-size: 26rpx; color: rgba(255,255,255,0.6); margin-bottom: 16rpx; }
.price-row { display: flex; align-items: flex-end; gap: 8rpx; }
.price-currency { font-size: 36rpx; color: #c9a96e; font-weight: bold; padding-bottom: 10rpx; }
.price-amount { font-size: 80rpx; color: #c9a96e; font-weight: 800; line-height: 1; }
.price-per { font-size: 24rpx; color: rgba(255,255,255,0.5); margin-top: 12rpx; }
.price-fee-row { display: flex; align-items: center; gap: 16rpx; margin-top: 20rpx; }
.fee-item { font-size: 22rpx; color: rgba(255,255,255,0.45); }
.fee-sep { font-size: 22rpx; color: rgba(255,255,255,0.3); }

/* ── 步骤4：提交按钮 ── */
.submit-btn {
  width: 100%;
  height: 96rpx;
  line-height: 96rpx;
  background: linear-gradient(135deg, #c9a96e, #e8c98a);
  color: #1a2b4a;
  font-size: 32rpx;
  font-weight: 700;
  border-radius: 48rpx;
  border: none;
  box-shadow: 0 8rpx 24rpx rgba(201,169,110,0.4);
}

/* ── 底部浮动价格条 ── */
.float-price-bar {
  position: fixed;
  left: 0;
  right: 0;
  /* nav-bar: 24+88+24=136rpx，再加 safe-area（小程序底部虚拟导航条）*/
  bottom: calc(136rpx + env(safe-area-inset-bottom));
  background: rgba(26,43,74,0.96);
  padding: 16rpx 32rpx;
  display: flex;
  flex-direction: column;
  border-top: 1rpx solid rgba(201,169,110,0.3);
  animation: slideUpIn 0.3s ease;
}
@keyframes slideUpIn {
  from { opacity: 0; transform: translateY(20rpx); }
  to   { opacity: 1; transform: translateY(0); }
}
.float-price-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.float-price-label {
  font-size: 24rpx;
  color: rgba(255,255,255,0.55);
}
.float-price-range {
  display: flex;
  align-items: center;
  gap: 4rpx;
}
.float-price-value {
  font-size: 28rpx;
  color: #c9a96e;
  font-weight: 700;
}
.float-price-sep {
  font-size: 24rpx;
  color: rgba(255,255,255,0.4);
}
.float-price-tip {
  font-size: 20rpx;
  color: rgba(255,255,255,0.3);
}

/* ── 底部导航栏 ── */
.nav-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  gap: 24rpx;
  padding: 24rpx 32rpx;
  padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
  background-color: #1a2b4a;
  border-top: 1rpx solid rgba(255,255,255,0.08);
}
.nav-btn {
  flex: 1;
  height: 88rpx;
  line-height: 88rpx;
  border-radius: 44rpx;
  font-size: 30rpx;
  font-weight: 600;
  border: none;
}
.prev-btn {
  background: rgba(255,255,255,0.1);
  color: rgba(255,255,255,0.7);
}
.prev-btn.invisible { visibility: hidden; }
.next-btn {
  background: linear-gradient(135deg, #c9a96e, #e8c98a);
  color: #1a2b4a;
}
</style>
