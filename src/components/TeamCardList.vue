<template>
    <van-card v-for="team in props.teamList" :key="team.id">
        <template #thumb>
            <van-image :src="team.avatar || ''" />
        </template>
        <template #title>
            <div class="name"> {{ team.name }}</div>
        </template>

        <template #desc>
            <div class="profile">{{ team.description }} </div>
        </template>

        <template #tags>
            <div class="tagItem" v-for="tag in team.tags" :key="tag">
                {{ tag }}
            </div>
        </template>
        <template #footer>
            <van-button size="small" type="warning" v-if="user && (team.createUser.id == user.id || user.userRole == 1)"
                @click="router.push('/team/update/' + team.id)">更新队伍</van-button>
            <van-button size="small" type="danger" v-if="team.hasJoin" @click="quitTeam(team.id)">退出队伍</van-button>
            <van-button size="small" type="primary"
                v-if="!team.hasJoin || (user && user.userRole == 1 && !team.hasJoin)"
                @click="joinTeam(team.id)">加入队伍</van-button>
            <van-button size="small" color="#4FB2CD" v-else @click="chatChat(team.id)">聊一聊天</van-button>

        </template>
    </van-card>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import type { UserType } from '../models/user';
import { useUserStore } from '../store/user';
import { ref, onMounted } from 'vue';
import myAxios from '../utils/myAxios';
import { Toast } from 'vant';


const userStore = useUserStore();
const router = useRouter();

// 使用响应式变量存储用户数据
const user = ref<User | null>(null);

// 在组件挂载时获取用户数据
onMounted(async () => {
  try {
    // 如果用户存储中没有用户数据，则从服务器获取
    if (!userStore.user.id) {
      await userStore.getUser();
    }
    user.value = userStore.user as unknown as User;
    console.log('TeamCardList 获取到的用户数据:', user.value);
  } catch (error) {
    console.error('获取用户数据失败:', error);
  }
});
//推送父组件
const emit = defineEmits(['quitTeam'])
const quitTeam = async (teamId: number) => {
    try {
        const res = await myAxios.post('/team/quit', null, { params: { teamId } })
        console.log('退出队伍响应:', res);
    }
    catch (error) {
        console.error('退出队伍失败:', error);
        Toast.error('退出队伍失败');
    }
    emit('quitTeam', true)

}
const joinTeam = async (teamId: number) => {
    try {
        const res = await myAxios.post('/team/join', null, { params: { teamId } })
        console.log('加入队伍响应:', res);
        // 由于 myAxios 拦截器返回的是 response.data，所以 res 就是数据本身
        if (res  || (res as any).code === 0) {
                router.push({
                    path: `/team/chat/${teamId}`
                })
        } else {
            Toast.error((res as any)?.message || '加入队伍失败');
        }
    } catch (error) {
        console.error('加入队伍失败:', error);
        Toast.error('加入队伍失败');
    }
}  
    // 跳转到队伍聊天页面，需要传参 teamId
    const chatChat = (teamId: number) => {
        router.push({
            path: `/team/chat/${teamId}`
        });
    }



interface Team {
    id: number;
    avatar: string | null;
    name: string;
    description: string;
    tags: string[]; // 后端返回的是数组
    userId: number;
    hasJoin: boolean; // 修正属性名
    hasJoinNum: number;
    joinUserIds: any | null;
    maxNum: number;
    status: number;
    createTime: string;
    updateTime: string;
    createUser: UserType;
    expireTime: string | null;
}

interface User {
    id: number;
    username: string;
    userAccount: string;
    avatarUrl?: string | null; // 修改为avatar，与后端数据一致
    profile?: string;
    gender: number;
    phone: string;
    email: string;
    userStatus: number;
    userRole: number;
    tags: string; // 后端返回的是字符串，需要解析
    createTime: string | null;
    updateTime: string | null;
};

/* 接收父组件传递的队伍列表 */
const props = defineProps<{
    teamList: Team[];
}>();

</script>
<style scoped>
.van-card{
    height: 130px;
}
.userName {
    font-size: 16px;
    font-weight: bold;
}

.userProfile {
    font-size: 14px;
    color: #666;
}

.tagItem {
    display: inline-block;
    margin-right: 8px;
    margin-bottom: 8px;
    padding: 4px 2px;
    border-radius: 4px;
    background-color: #d2d6e5;
}
</style>