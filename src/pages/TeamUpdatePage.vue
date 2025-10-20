<template>
    <van-field v-model="teamInfo.name" label="队伍名称" :placeholder=" teamInfo.name ||'请输入队伍名称'" />

    <van-field v-model="inputTags" type="text" label="队伍标签" @click="showTagsPopup = true" placeholder="请重新选择队伍标签" />
    <van-popup v-model:show="showTagsPopup" round position="bottom">
        <van-field v-model="customTag" label="自定义标签" placeholder="请重新输入自定义标签" />
        <van-button type="primary" @click="addTag(customTag)">添加标签</van-button>
        <van-tree-select v-model:active-id="activeIds" v-model:main-active-index="activeIndex" :items="items" />
    </van-popup>

    <van-field v-model="teamInfo.description" type="textarea" label="队伍描述"
        :placeholder=" teamInfo.description ||'请输入队伍描述'" />

    <van-field v-model="teamInfo.maxNum" type="number" label="最大人数"
        :placeholder=" teamInfo.maxNum.toString() ||'请输入最大人数'" />

    <van-field v-model="teamInfo.password" type="password" label="密码" :placeholder=" teamInfo.password ||'加密队伍请设置密码'" />

    <van-field v-model="date" is-link name="日期" label="日期" :placeholder="date ||'请选择过期日期'"
        @click="showDatePopup = true" />
    <van-popup v-model:show="showDatePopup" round position="bottom">
        <van-date-picker v-model="currentDate" type="datetime" title="选择日期" @confirm="onDateConfirm" />
    </van-popup>

    <van-field v-model="time" is-link name="时间" label="时间" :placeholder=" time ||'请选择过期时间' "
        @click="showTimePopup = true" />
    <van-popup v-model:show="showTimePopup" round position="bottom">
        <van-time-picker v-model="currentTime" title="选择时间" @confirm="onTimeConfirm" />
    </van-popup>
    <van-button type="primary" @click="updateTeam">更新队伍</van-button>
</template>

<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router';
import { ref } from 'vue';
import myAxios from '../utils/myAxios';
import { onMounted } from 'vue';
import { watch } from 'vue';
import type { TeamType } from '../models/team.d';
import { Toast } from 'vant';

const router = useRouter();

const route = useRoute();

const id = route.params.id;



onMounted(() => {
    getTeamInfo();
})
const teamInfo = ref<TeamType>({
    id: 0,
    name: '',
    tags: [],
    description: '',
    maxNum: 0,
    password: '',
    expireTime: '',
    status: 0,
    createTime: '',
    updateTime: '',
    createUser: null,
    hasJoin: false,
    hasJoinNum: 0,
    joinUserIds: [],
    userId: 0,
    avatar: '',
})
/* 获取队伍信息 */
const getTeamInfo = async () => {
    
    
    const res = await myAxios.get('/team/get', {
        params: { id: id }  // axios会自动拼接为 ?id=xxx
    });
    if (res.data) {
        teamInfo.value = res.data;
        date.value = res.data.expireTime?.split(' ')[0] || '';
        time.value = res.data.expireTime?.split(' ')[1] || '';
    }
    else {
        Toast.error('获取队伍信息失败');
    }
}



const updateTeam = async () => {

    teamInfo.value.tags = activeIds.value;
    
    const res = await myAxios.post('/team/update', teamInfo.value);
    if (res.data) {
        Toast.success('更新队伍成功');
        router.push('/team');
    }
    else {
        Toast.error('更新队伍失败');
    }
}


/* 
    搜索队伍区域
*/

const name = ref('')
const inputTags = ref('')
const description = ref('')
const maxNum = ref(0)
const password = ref('')
const showTagsPopup = ref(false)
const activeIndex = ref(0);

/* 标签选择器逻辑 */
const activeIds = ref([]);
const customTag = ref('');
/* 标签树 */
const items = [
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
const addTag = (tag: string) => {
    if (tag) {
        activeIds.value = [...activeIds.value, tag as never];
    }
    customTag.value = '';
};
watch(activeIds, (newTags) => {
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


</script>

<style scoped>

</style>