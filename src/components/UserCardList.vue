<template>
    <van-card v-for="user  in userList" :key="user.id" >

        <template #thumb>
            <van-image :src="user.avatarUrl || ''" />
        </template>
        <template #title>
            <div class="userName"> {{ user.username }}</div>
        </template>

        <template #desc>
            <div class="userProfile">{{ user.profile }} </div>
        </template>

        <template #tags >
            <div class="tagItem" v-for="tag in user.tags" :key="tag" >
               {{ tag }}
            </div>
        </template>
        <template #footer>
            <van-button size="small" type="primary" @click="chatWith(user)">聊一聊</van-button>
        </template>
    </van-card>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';

const router = useRouter();

interface User {
    avatarUrl: string | null;
    createTime: string | null;
    email: string;
    gender: number;
    id: number;
    phone: string;
    tags: string[];
    profile: string
    updateTime: string | null;
    userAccount: string;
    userRole: number;
    userStatus: number;
    username: string;
}





/* 接收父组件传递的用户列表 */
defineProps<({
    userList: User[];
})>();
const chatWith = (user : any) => {
    router.push({
        path: `/user/chat/${user.id}`
    })
    
}



</script>
<style scoped>
.van-card {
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