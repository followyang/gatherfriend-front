<template>

    <van-cell-group inset>
        <van-field v-model="name" label="队伍名称" placeholder="请输入队伍名称" />

        <van-field v-model="inputTags" type="text" label="队伍标签" @click="showTagsPopup = true" placeholder="请选择队伍标签" />
        <van-popup v-model:show="showTagsPopup" round position="bottom">
            <van-field v-model="customTag" label="自定义标签" placeholder="请输入自定义标签" />
            <van-button type="primary" @click="addTag(customTag)">添加标签</van-button>
            <van-tree-select v-model:active-id="activeIds" v-model:main-active-index="activeIndex" :items="items" />
        </van-popup>

        <van-field v-model="description" type="textarea" label="队伍描述" placeholder="请输入队伍描述" />

        <van-field v-model="maxNum" type="number" label="最大人数" placeholder="请输入最大人数" />

        <van-field v-model="password" type="password" label="密码" placeholder="加密队伍请设置密码" />

        <van-field v-model="date" is-link name="日期" label="过期日期" placeholder="请选择过期日期" @click="showDatePopup = true" />
        <van-popup v-model:show="showDatePopup" round position="bottom">
            <van-date-picker v-model="currentDate" type="datetime" title="选择日期" @confirm="onDateConfirm" :min-date="minDate" />
        </van-popup>

        <van-field v-model="time" is-link name="时间" label="过期时间" placeholder="请选择过期时间" @click="showTimePopup = true" />
        <van-popup v-model:show="showTimePopup" round position="bottom">
            <van-time-picker v-model="currentTime" title="选择时间" @confirm="onTimeConfirm" />
        </van-popup>

        <van-button type="primary" @click="submitForm">创建队伍</van-button>
    </van-cell-group>

</template>

<script setup lang="ts">

import { ref } from 'vue'
import { watch } from 'vue'
import myAxios from '../utils/myAxios';
import { useRouter } from 'vue-router';
import dayjs from 'dayjs';

const router = useRouter();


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



// 定义最小日期为当前时间，确保类型为Date
const minDate = ref(new Date())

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



const onDateConfirm = () => {
    if (currentDate.value && currentDate.value.length >= 3) {
        date.value = currentDate.value.join('-')
    }
    showDatePopup.value = false
}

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
    
    const teamInfo = {
        name: name.value,
        tags: JSON.stringify(activeIds.value),
        description: description.value,
        maxNum: maxNum.value,
        password: password.value,
        expireTime: `${date.value} ${time.value}:00`,
    }
    
    try {
        const res = await myAxios.post('/team/add', teamInfo);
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



</script>
<style scoped></style>