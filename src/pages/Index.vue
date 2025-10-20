<template>
  <div class="index-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">聚友GOGO</h1>
      <p class="page-subtitle">找到志同道合的伙伴，一起前行</p>
    </div>

    <!-- 功能导航卡片 -->
    <div class="nav-cards">
      <!-- 聊盆友 -->
      <div class="nav-card" @click="navigateTo('/community')">
        <div class="card-icon">💬</div>
        <h3 class="card-title">聊盆友</h3>
        <p class="card-desc">认识新朋友，分享生活</p>
      </div>

      <!-- 找对伍 -->
      <div class="nav-card" @click="navigateTo('/team')">
        <div class="card-icon">👥</div>
        <h3 class="card-title">找对伍</h3>
        <p class="card-desc">加入团队，共同活动</p>
      </div>

      <!-- 同行去 -->
      <div class="nav-card" @click="navigateTo('/car/match')">
        <div class="card-icon">🚗</div>
        <h3 class="card-title">同行去</h3>
        <p class="card-desc">拼车出行，节省费用</p>
      </div>
    </div>

    <!-- 底部装饰 -->
    <div class="footer-decoration">
      <div class="decoration-line"></div>
      <span class="decoration-text">让出行更有趣</span>
      <div class="decoration-line"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

// 页面跳转函数
const navigateTo = (path: string) => {
  router.push(path)
}
</script>

<style scoped>
.index-page {
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: calc(100vh - 100px);
}

.page-header {
  text-align: center;
  margin-bottom: 30px;
  margin-top: 20px;
}

.page-title {
  font-size: 32px;
  font-weight: 600;
  color: #2c3e50;
  margin: 0 0 10px 0;
  letter-spacing: 2px;
}

.page-subtitle {
  font-size: 16px;
  color: #7f8c8d;
  margin: 0;
  font-weight: 300;
}

.nav-cards {
  display: flex;
  flex-direction: column;
  gap: 15px;
  width: 100%;
  max-width: 400px;
  margin-bottom: 30px;
}

.nav-card {
  background: white;
  border-radius: 12px;
  padding: 20px 15px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border: 1px solid #e8ecf0;
}

.nav-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  border-color: #1976d2;
}

.card-icon {
  font-size: 36px;
  margin-bottom: 10px;
  display: block;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
  margin: 0 0 6px 0;
}

.card-desc {
  font-size: 14px;
  color: #7f8c8d;
  margin: 0;
  line-height: 1.4;
}

.footer-decoration {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-top: auto;
  margin-bottom: 20px;
}

.decoration-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(to right, transparent, #bdc3c7, transparent);
}

.decoration-text {
  font-size: 12px;
  color: #95a5a6;
  font-weight: 300;
  letter-spacing: 1px;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .index-page {
    padding: 15px;
  }
  
  .page-title {
    font-size: 24px;
  }
  
  .nav-cards {
    max-width: 100%;
  }
  
  .nav-card {
    padding: 15px 10px;
  }
  
  .card-icon {
    font-size: 32px;
  }
  
  .card-title {
    font-size: 16px;
  }
}

/* 点击效果 */
.nav-card:active {
  transform: translateY(-2px);
  transition: transform 0.1s ease;
}
</style>