<template>
  <div class="car-match-page">
    <!-- 顶部按钮区域 -->
    <div class="top-buttons">
      <van-button 
        type="primary" 
        size="large" 
        :class="{ active: currentView === 'match' }"
        @click="switchView('match')"
      >
        开始拼车
      </van-button>
      <van-button 
        type="success" 
        size="large" 
        :class="{ active: currentView === 'publish' }"
        @click="switchView('publish')"
      >
        发布拼车
      </van-button>
    </div>

    <!-- 分割线 -->
    <div class="divider"></div>

    <!-- 内容区域 -->
    <div class="content-area">
      <!-- 开始拼车 - 显示队伍列表 -->
      <div v-if="currentView === 'match'" class="match-content">
        <div class="section-header">
          <h3>可拼车队伍</h3>
          <van-button size="small" type="primary" @click="refreshTeams">刷新</van-button>
        </div>
        <TeamCardList 
          :teamList="teamList" 
          @quitTeam="handleQuitTeam"
        />
        <van-empty v-if="teamList.length === 0" description="暂无拼车队伍" />
      </div>

      <!-- 发布拼车 - 显示创建表单 -->
      <div v-if="currentView === 'publish'" class="publish-content">
        <div class="section-header">
          <h3>发布拼车信息</h3>
        </div>
        <TeamAddPage />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import TeamCardList from '../components/TeamCardList.vue'
import TeamAddPage from './TeamAddPage.vue'
import myAxios from '../utils/myAxios'
import { Toast } from 'vant'

// 当前视图状态
const currentView = ref<'match' | 'publish'>('match')

// 队伍列表数据
const teamList = ref<any[]>([])

// 切换视图
const switchView = (view: 'match' | 'publish') => {
  currentView.value = view
  if (view === 'match') {
    loadTeams()
  }
}

// 加载队伍列表
const loadTeams = async () => {
  try {
    const res = await myAxios.get('/team/list', {
      params: {
        pageNum: 1,
        pageSize: 10
      }
    })
    if (res && res.data) {
      teamList.value = res.data.records || []
    }
  } catch (error) {
    console.error('加载队伍列表失败:', error)
    Toast.error('加载队伍列表失败')
  }
}

// 刷新队伍列表
const refreshTeams = () => {
  loadTeams()
}

// 处理退出队伍
const handleQuitTeam = () => {
  loadTeams() // 重新加载队伍列表
}

// 组件挂载时加载数据
onMounted(() => {
  loadTeams()
})
</script>

<style scoped>
.car-match-page {
  min-height: calc(100vh - 100px);
  background: linear-gradient(135deg, #667eea 0%, #3672c5 100%);
  padding: 20px;
}

.top-buttons {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
}

.top-buttons .van-button {
  flex: 1;
  height: 50px;
  border-radius: 25px;
  font-size: 16px;
  font-weight: 600;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.top-buttons .van-button.active {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
}

.top-buttons .van-button:not(.active) {
  opacity: 0.8;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border-color: rgba(255, 255, 255, 0.3);
}

.divider {
  height: 2px;
  background: linear-gradient(to right, transparent, rgba(255, 255, 255, 0.5), transparent);
  margin: 20px 0;
  border-radius: 1px;
}

.content-area {
  background: white;
  border-radius: 10px;
  padding: 10px;
  min-height: 430px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 2px solid #f0f0f0;
}

.section-header h3 {
  margin: 0;
  color: #2c3e50;
  font-size: 20px;
  font-weight: 600;
}

.match-content {
  min-height: 300px;
}

.publish-content {
  min-height: 300px;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .car-match-page {
    padding: 15px;
  }
  
  .top-buttons {
    gap: 10px;
  }
  
  .top-buttons .van-button {
    height: 45px;
    font-size: 14px;
  }
  
  .content-area {
    padding: 15px;
    border-radius: 15px;
  }
  
  .section-header h3 {
    font-size: 18px;
  }
}
</style>