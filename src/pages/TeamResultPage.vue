<template>
    <div class="team-page">
        <TeamCardList :teamList="teamList" />
        <van-button class="fixed-button" type="primary" @click="router.push('/team/add')">+</van-button>
    </div>

</template>

<script setup lang="ts">

import { ref } from 'vue';
import type { TeamType } from '../models/team.d'; // 确保 TeamType 定义在 '../models/team' 文件中，且后续会被使用
import TeamCardList from '../components/TeamCardList.vue';
import myAxios from '../utils/myAxios';
import { onMounted } from 'vue';

import { useRouter, useRoute } from 'vue-router';
const router = useRouter();
const route = useRoute();

const teamList = ref<TeamType[]>([]);



const teamQuerySearch = ref({
});
teamQuerySearch.value = route.query;
onMounted(() => {
    getTeamList();
})
const getTeamList = async () => {
    const res = await myAxios.post('/team/search', teamQuerySearch.value);
    if (res.data) {
        teamList.value = res.data;
        console.log('队伍列表响应:', res);
        teamList.value.forEach(item => {
            item.tags = JSON.parse(item.tags);
        });
        console.log('队伍列表:', teamList.value);
    }
}



</script>
<style scoped>
.team-page {
    padding: 0 0 136px 0;
}

/* 添加固定按钮样式 */
.fixed-button {
    /* 设置为固定定位 */
    position: fixed;
    /* 定位在右下角 */
    right: 20px;
    bottom: 120px;
    /* 增加 z-index 确保显示在最上层 */
    z-index: 999;
    /* 调整按钮大小 */
    width: 60px;
    height: 60px;
    /* 设置为圆形 */
    border-radius: 50%;
    /* 调整文字大小和位置 */
    font-size: 28px;
    line-height: 60px;
    /* 确保内容居中 */
    display: flex;
    align-items: center;
    justify-content: center;
    /* 添加阴影效果增强视觉效果 */
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
</style>
