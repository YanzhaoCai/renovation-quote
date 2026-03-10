<template>
  <view class="page">

    <!-- 自定义导航栏：padding-top 动态设为 statusBarHeight，避免华为等机型被遮挡 -->
    <view class="nav-bar" :style="navBarStyle">
      <text class="nav-title">智能装修报价</text>
    </view>

    <!-- 页面主体 -->
    <view class="content">
      <text class="brand-title">智能装修报价</text>
      <text class="brand-sub">专业 · 透明 · 一键估价</text>
      <button class="btn" @tap="goToQuote">开始报价</button>
    </view>

  </view>
</template>

<script setup>
const { statusBarHeight } = uni.getSystemInfoSync()

const navBarStyle = {
  paddingTop: statusBarHeight + 'px',
  height: (statusBarHeight + 44) + 'px',
}

function goToQuote() {
  uni.navigateTo({ url: '/pages/quote/quote' })
}
</script>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: #1a2b4a;
}
.nav-bar {
  width: 100%;
  background-color: #1a2b4a;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 12px;
  box-sizing: border-box;
  flex-shrink: 0;
}
.nav-title {
  font-size: 17px;
  font-weight: 600;
  color: #ffffff;
}
.content {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 32rpx;
  padding: 0 60rpx;
}
.brand-title {
  font-size: 52rpx;
  font-weight: 800;
  color: #ffffff;
  letter-spacing: 4rpx;
}
.brand-sub {
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.5);
  letter-spacing: 6rpx;
  margin-top: -16rpx;
}
.btn {
  width: 480rpx;
  height: 96rpx;
  line-height: 96rpx;
  margin-top: 40rpx;
  background: linear-gradient(135deg, #c9a96e, #e8c98a);
  color: #1a2b4a;
  font-size: 34rpx;
  font-weight: 700;
  border-radius: 48rpx;
  border: none;
  box-shadow: 0 8rpx 24rpx rgba(201, 169, 110, 0.4);
}
</style>
