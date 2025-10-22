<template>
  <div class="car-match-page">
    <!-- 顶部按钮区域 -->
    <div class="top-buttons">
      <van-button type="primary" size="large" :class="{ active: currentView === 'match' }" @click="switchView('match')">
        开始拼车
      </van-button>
      <van-button type="success" size="large" :class="{ active: currentView === 'publish' }"
        @click="switchView('publish')">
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
          <h3>拼车</h3>
          <van-button v-if="!isLocation" size="small" type="primary" @click="handleGetLocation">定位</van-button>
          <van-button v-if="isLocation" size="small" type="primary" @click="refreshTeams">刷新</van-button>
        </div>
        <img v-if="!isHaveCarList" src="../assets/photo/汽车-Benz.png" alt="汽车图片" class="car-image"></img>

        <div  v-else class="team-list">
          <TeamCardList :teamList="teamList" />
        </div>
      </div>

      <!-- 发布拼车 - 显示创建表单 -->
      <div v-if="currentView === 'publish'" class="publish-content">
        <div class="section-header">
          <h3>发布拼车信息</h3>
          <van-button size="small" type="primary" @click="handleGetLocation">定位</van-button>
        </div>

        <van-cell-group inset>
          <van-field v-model="name" label="队伍名称" placeholder="请输入队伍名称" />

          <van-field v-model="inputTags" type="text" label="队伍标签" @click="showTagsPopup = true"
            placeholder="请选择队伍标签(拼车必选)" />
          <van-popup v-model:show="showTagsPopup" round position="bottom">
            <van-field v-model="customTag" label="自定义标签" placeholder="请输入自定义标签" />
            <van-button type="primary" @click="addTag(customTag)">添加标签</van-button>
            <van-tree-select v-model:active-id="activeIds" v-model:main-active-index="activeIndex" :items="items" />
          </van-popup>

          <van-field v-model="description" type="textarea" label="队伍描述" placeholder="(出发地)->(目的地) 时间点范围" />

          <van-field v-model="maxNum" type="number" label="最大人数" placeholder="请输入队伍最大人数(至少2人)" />


          <van-field v-model="time" is-link name="时间" label="过期时间" placeholder="请选择过期时间"
            @click="showTimePopup = true" />
          <van-popup v-model:show="showTimePopup" round position="bottom">
            <van-time-picker v-model="currentTime" title="选择时间" @confirm="onTimeConfirm" :min-hour="minHour"
              :min-minute="minMinute" />
          </van-popup>

          <van-button type="primary" @click="submitForm">创建队伍</van-button>
        </van-cell-group>
      </div>
    </div>
  </div>

</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

import myAxios from '../utils/myAxios'
import { showToast } from 'vant'
import { watch } from 'vue'
import { useRouter } from 'vue-router';
import dayjs from 'dayjs';
import { showDialog } from 'vant';
// import TeamCardList from '../components/TeamCardList.vue';
import TeamCardList from '../components/TeamCardList.vue';

const router = useRouter();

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

// 汽车图片与carTeamList的默认显示，
const isHaveCarList = ref(false)
// 加载队伍列表
const loadTeams = async () => {
  try {
    const res = await myAxios.get('team/getMatchCar', {
      params: {
        longitude: longitude.value,
        latitude: latitude.value
      }
    })
    if (res && res.data) {
      teamList.value = res.data || []
      teamList.value.forEach(item => {
        if (item.tags && typeof item.tags === 'string') {
          item.tags = JSON.parse(item.tags);
        }
      })
      console.log('加载到的队伍列表:', teamList.value)
      isHaveCarList.value = true
    }
  } catch (error) {
    console.error('加载队伍列表失败:', error)
    showToast('加载队伍列表失败')
  }
}

// 刷新队伍列表
const refreshTeams = () => {
  loadTeams()
}



// 组件挂载时加载数据
onMounted(() => {
  showDialog({
    title: '提示',
    message: '请注意：拼车队伍必须选择拼车标签，否则无法发布拼车队伍。发布拼车后，请避免进行大范围活动，避免定位误差',
    confirmButtonText: '知道了',
  })
})





const name = ref('')
const inputTags = ref('')
const description = ref('')
const maxNum = ref(0)
const password = ref('')
const showTagsPopup = ref(false)

/* 标签选择器逻辑 */
const activeIds = ref([]);
const activeIndex = ref(0);
const customTag = ref('');
/* 标签树 */
const items = [
  {
    text: '拼车(必选)',
    children: [
      { text: '拼车', id: '拼车' },
      { text: '景区往返', id: '景区往返' },
      { text: '长途出行', id: '长途出行' },
      { text: '节假日出行', id: '节假日出行' },
      { text: '上下班通勤', id: '上下班通勤' },
    ],
  }
];
// 添加标签
const addTag = (tag: string) => {
  if (tag) {
    activeIds.value = [...activeIds.value, tag as never];
  }
  customTag.value = '';
};
watch(activeIds, (newTags) => {
  inputTags.value = newTags.join(', ')
});



// 定义最小日期为当前时间，确保类型为Date
const minDate = ref(new Date())
const minHour = ref(dayjs().hour())
const minMinute = ref(dayjs().minute())

// 初始化当前日期为今天
const nowDate = ref(dayjs().format('YYYY-MM-DD'))

// 当前日期（van-date-picker需要的数组格式）
const currentDate = ref<string[]>(nowDate.value.split('-'))
const showDatePopup = ref(false)
const date = ref(nowDate.value)
const showTimePopup = ref(false)
const time = ref('12:00')
// 当前时间（van-time-picker需要的数组格式，注意：vant组件需要string[]类型）
const currentTime = ref<string[]>(['12', '00'])


const onTimeConfirm = () => {
  if (currentTime.value && Array.isArray(currentTime.value) && currentTime.value.length >= 2) {
    // 由于currentTime已经是string类型数组，不需要再调用toString()
    time.value = `${currentTime.value?.[0]?.padStart(2, '0') || '00'}:${currentTime.value?.[1]?.padStart(2, '0') || '00'}`
  }
  showTimePopup.value = false
}


const submitForm = async () => {
  // 添加表单验证
  if (!name.value || !inputTags.value || !description.value || !maxNum.value || !date.value || !time.value) {
    alert('请填写完整的队伍信息');
    return;
  }
  if(maxNum.value < 2) {
    alert('最大人数不能小于2人');
    return;
  }
  if (!longitude.value || !latitude.value) {
    alert('请先定位或重新定位');
    return;
  }

  const teamInfo = {
    name: name.value,
    tags: activeIds.value as string[],
    description: description.value,
    maxNum: maxNum.value,
    password: password.value,
    expireTime: `${date.value} ${time.value}:00`,
    longitude: longitude.value,
    latitude: latitude.value

  }

  try {
    const res = await myAxios.post('/team/addMatchCar', teamInfo);
    if (res.data) {
      alert('创建队伍成功');
      router.push('/team');
    } else {
      alert('创建队伍失败: ' + ('未知错误'));
    }
  } catch (error) {
    console.error('创建队伍时发生错误:', error);
    alert('创建队伍失败，请稍后重试');
  }
}

/** 获取位置 */
const latitude = ref<number | null>(null)
const longitude = ref<number | null>(null)
const isLocationLoading = ref(false)
const isLocation = ref(false)

const getCurrentLocation = async (): Promise<{ lat: number, lng: number } | null> => {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      showToast('您的浏览器不支持地理定位')
      resolve(null)
      return
    }

    isLocationLoading.value = true

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude
        const lng = position.coords.longitude

        latitude.value = lat
        longitude.value = lng
        isLocationLoading.value = false

        showToast('位置获取成功')
        resolve({ lat, lng })
      },
      (error) => {
        isLocationLoading.value = false
        let message = ''

        switch (error.code) {
          case error.PERMISSION_DENIED:
            message = '需要位置权限才能使用此功能'
            // 引导用户手动开启权限
            showDialog({
              title: '位置权限',
              message: '请在浏览器设置中允许位置访问，或手动输入地址',
              confirmButtonText: '知道了'
            })
            break
          case error.POSITION_UNAVAILABLE:
            message = '位置信息不可用，请检查网络连接'
            break
          case error.TIMEOUT:
            message = '获取位置超时，请重试'
            break
          default:
            message = '获取位置失败'
            break
        }

        showToast(message)
        resolve(null)
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 300000  // 5分钟缓存
      }
    )
  })
}

// 手动获取位置（比如点击按钮）
const handleGetLocation = async () => {
  const location = await getCurrentLocation()
  if (location) {
    console.log('当前位置:', location)
    latitude.value = location.lat
    longitude.value = location.lng
  }
  isLocation.value = true
  loadTeams()
}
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
:global(.car-match-tip .van-dialog) {
  border-radius: 14px;
}

:global(.car-match-tip .van-dialog__header) {
  font-weight: 600;
  color: #044892;
}

:global(.car-match-tip .van-dialog__confirm),
:global(.car-match-tip .van-dialog__cancel) {
  border-radius: 999px;
}

:global(.car-match-tip .van-button--primary) {
  background: #044892;
  border-color: #044892;
}

.car-image {
  width: 100%;
  height: 200px;
  object-fit: cover;
  border-radius: 12px;
  margin: 20px 0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.car-image:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}

@media (max-width: 768px) {
  .car-image {
    height: 160px;
    margin: 15px 0;
    border-radius: 8px;
  }
}

</style>