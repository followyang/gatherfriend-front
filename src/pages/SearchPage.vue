<template>

    <div class="search-container">
        <!-- 搜索队伍区域 - 红色背景 -->
        <div class="search-section team-search" @click="isTeamSearch = true">
            <div class="search-content">
                <div class="search-icon">
                    <Icon name="search" size="25px" color="#fff" />
                </div>
                <div class="search-text" @click="">搜索队伍</div>
            </div>
        </div>
        <!-- 搜索用户区域 - 蓝色背景 -->
        <div class="search-section user-search" @click="isTeamSearch = false">
            <div class="search-content">
                <div class="search-icon">
                    <Icon name="search" size="25px" color="#fff" />
                </div>
                <div class="search-text">搜索用户</div>
            </div>
        </div>
    </div>

    <div v-if="isTeamSearch" class="search-team-input-container">
        <van-cell-group inset>
            <van-field v-model="name" label="队伍名称" placeholder="请输入队伍名称" />

           

            <van-field v-model="description" type="textarea" label="队伍描述" placeholder="请输入队伍描述" />

            <van-field v-model="maxNum" type="number" label="最大人数" placeholder="请输入最大人数" />

            <van-field v-model="password" type="password" label="密码" placeholder="加密队伍请设置密码" />

            <van-field v-model="date" is-link name="日期" label="日期" placeholder="请选择过期日期"
                @click="showDatePopup = true" />
            <van-popup v-model:show="showDatePopup" round position="bottom">
                <van-date-picker v-model="currentDate" type="datetime" title="选择日期" @confirm="onDateConfirm" />
            </van-popup>

            <van-field v-model="time" is-link name="时间" label="时间" placeholder="请选择过期时间"
                @click="showTimePopup = true" />
            <van-popup v-model:show="showTimePopup" round position="bottom">
                <van-time-picker v-model="currentTime" title="选择时间" @confirm="onTimeConfirm" />
            </van-popup>

            <van-button type="primary" @click="submitForm">搜索队伍</van-button>
        </van-cell-group>
    </div>
    <div v-else class="search-user-input-container">
        <!-- 用户名和标签输入框之间的分割线 -->
        <van-divider :style="{ color: '#1989fa', borderColor: '#1989fa' }"></van-divider>

        <van-cell-group inset>
            <!-- 输入用户名 -->
            <van-field v-model="userName" label="用户名" placeholder="请输入搜索的用户名" />
        
        </van-cell-group>
        <van-button type="primary" @click="search">搜索</van-button>
        <van-tree-select v-model:active-id="activeIds" v-model:main-active-index="activeIndex" :items="items" />
    </div>


</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { Icon } from 'vant';
import { ref } from 'vue';
import myAxios from '../utils/myAxios';
import { watch } from 'vue';
import { Toast } from 'vant';

const router = useRouter();


/* 
    搜索队伍区域
*/

const name = ref('')
const inputTags = ref('')
const description = ref('')
const maxNum = ref(0)
const password = ref('')
const showTagsPopup = ref(false)

/* 标签选择器逻辑 */
const activeTeamIds = ref([]);
const activeTeamIndex = ref(0);
const customTag = ref('');
/* 标签树 */
const TeamItems = [
    {
        text: '运动',
        children: [
            { text: '蓝球', id: '篮球' },
            { text: '羽毛球', id: '羽毛球' },
            { text: '乒乓球', id: '乒乓球' },
            { text: '跑步', id: '跑步' },
            { text: '健身', id: '健身' },
            { text: '骑行', id: '骑行' },
            { text: '徒步', id: '徒步' },
        ],
    },
    {
        text: '学习',
        children: [
            { text: '四级', id: '四级' },
            { text: '六级', id: '六级' },
            { text: '期末', id: '期末' },
            { text: '高考', id: '高考' },
            { text: '工作', id: '工作' },
        ],
    },
    {
        text: '游戏',
        children: [
            { text: '王者', id: '王者' },
            { text: 'go', id: 'go' },
            { text: 'cs', id: 'cs' },
            { text: 'LOL', id: 'LOL' },
            { text: '和平精英', id: '和平精英' },
        ],
    },
    {
        text: ' 文艺 ',
        children: [
            { text: ' 摄影 ', id: '摄影' },
            { text: ' 绘画 ', id: '绘画' },
            { text: ' 写作 ', id: '写作' },
            { text: ' 手账 ', id: '手账' },
            { text: ' 陶艺 ', id: '陶艺' },
            { text: ' 篆刻 ', id: '篆刻' },
            { text: ' 插画 ', id: '插画' },
            { text: ' 短视频剪辑 ', id: '短视频剪辑' },
            { text: ' 剧本杀创作 ', id: '剧本杀创作' }
        ]
    },
    {
        text: ' 个人 ',
        children: [
            { text: ' 旅游 ', id: '旅游' },
            { text: ' 美食 ', id: '美食' },
            { text: ' 运动 ', id: '运动' },
            { text: ' 学习 ', id: '学习' },
            { text: ' 游戏 ', id: '游戏' },
            { text: ' 文艺 ', id: '文艺' },
            { text: ' 个人 ', id: '个人' },
        ]
    }
];
// 添加标签
const addTeamTag = (tag: string) => {
    if (tag) {
        activeTeamIds.value = [...activeTeamIds.value, tag as never];
    }
    customTag.value = '';
};
watch(activeTeamIds, (newTags) => {
    inputTags.value = newTags.join(', ')
});

const currentDate = ref([])
const showDatePopup = ref(false)
const date = ref('')
const showTimePopup = ref(false)
const time = ref('')
const currentTime = ref([])
const onDateConfirm = () => {
    console.log(currentDate.value)
    date.value = currentDate.value[0] + '-' + currentDate.value[1] + '-' + currentDate.value[2]
    showDatePopup.value = false
}
const onTimeConfirm = () => {
    time.value = currentTime.value[0] + ':' + currentTime.value[1]
    showTimePopup.value = false
}


const submitForm = async () => {
    const expireTime = ref()
    if (date.value && time.value) {  
        expireTime.value = date.value + ' ' + time.value + ':00'
    }
    else {
        window.alert('请选择过期日期和时间')
        return
    }
  console.log(expireTime.value)
    const teamInfo = {
        name: name.value,
        tags: inputTags.value.split(', '),
        description: description.value,
        maxNum: maxNum.value,
        password: password.value,
        expireTime: expireTime.value,
        pageNum: 1,
        pageSize: 5,
    }
   /*  const res = await myAxios.post('/team/search', teamInfo);
    if (res.code === 0) {
        alert('搜索队伍成功');
        router.push('/team');
    } else {
        alert('搜索队伍失败: ' + (res.message || '未知错误'));
    } */
   router.push({
       path: '/team',
       query: teamInfo
   })
}
/* 
    搜索用户区域
*/
const userName = ref('');
const isTeamSearch = ref(true);
/* 
    标签选择器逻辑
*/
const activeIds = ref([]);
const activeIndex = ref(0);
const tag=ref('');
const tags = ref<string[]>([]);
/* 标签树 */
const items = [
    {
        text: '运动',
        children: [
            { text: '蓝球', id: '篮球' },
            { text: '羽毛球', id: '羽毛球' },
            { text: '乒乓球', id: '乒乓球' },
            { text: '跑步' , id:  '跑步' },
            { text: '健身' , id:  '健身' },
            { text: '骑行' , id:  '骑行' },
            { text: '徒步' , id:  '徒步' },
        ],
    },
    {
        text: '学习',
        children: [
            { text: '四级', id: '四级' },
            { text: '六级', id: '六级' },
            { text: '期末', id: '期末' },
            { text: '高考', id: '高考' },
            { text: '工作', id: '工作' },
        ],
    },
    {
        text: '游戏',
        children: [
            { text: '王者', id: '王者' },
            { text: 'go', id: 'go' },
            { text: 'cs', id: 'cs' },
            { text: 'LOL', id: 'LOL' },
            { text: '和平精英', id: '和平精英' },
        ],
    },
    {
        text: ' 文艺 ',
        children: [
            { text: ' 摄影 ', id: '摄影' }, 
            { text: ' 绘画 ', id: '绘画' }, 
            { text: ' 写作 ', id: '写作' }, 
            { text: ' 手账 ', id: '手账' }, 
            { text: ' 陶艺 ', id: '陶艺' }, 
            { text: ' 篆刻 ', id: '篆刻' }, 
            { text: ' 插画 ', id: '插画' }, 
            { text: ' 短视频剪辑 ', id: '短视频剪辑' }, 
            { text: ' 剧本杀创作 ', id: '剧本杀创作' }
        ]
    },
    {
        text: ' 个人 ',
        children: [
            { text: ' 旅游 ', id: '旅游' }, 
            { text: ' 美食 ', id: '美食' }, 
            { text: ' 运动 ', id: '运动' }, 
            { text: ' 学习 ', id: '学习' }, 
            { text: ' 游戏 ', id: '游戏' }, 
            { text: ' 文艺 ', id: '文艺' }, 
            { text: ' 个人 ', id: '个人' }, 
        ]
    }
];
// 添加标签
const addTag = (tag: string) => {
    if (tag) {
        activeIds.value.push(tag as never);
    }
};
// 标签添加状态
const show = ref(true);
// 关闭标签添加状态
const close = (id: string) => {
    activeIds.value = activeIds.value.filter(item => item !== id);
};

// 搜索
const search = () => {
    tags.value = activeIds.value;
    /* 
        处理标签为空的情况,防止空指针异常
    */
    if (tags.value==null) {
        tags.value = [""];
    }
    router.push({
        path: 'user/result',
        query: {
            username: userName.value,
            tags: activeIds.value,
            pageNum: 1,
            pageSize: 5,
        },
    });
};

</script>

<style scoped>
.search-container {
  min-height: 5vh;
  padding: 5px 10px;
  display: flex;
  flex-direction: row;
  gap: 10px;
  background-color: #ffffff;
}

.search-section {
  width: 100%;
  height: 50px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.search-section:active {
  transform: scale(0.98);
}

.team-search {
  background-color: #d17a7a;
}

.user-search {
  background-color: #7c9cb9;
}

.search-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.search-icon {
  background-color: rgba(255, 255, 255, 0.2);
  width: 2px;
  height: 2px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.search-text {
  color: #fff;
  font-size: 10px;
  font-weight: 600;
}
</style>