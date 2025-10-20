<template>
    <div class="user-result-page">
        <UserCardList :userList="userList" />
    </div>

</template>

<script setup lang="ts">
import  UserCardList from '../components/UserCardList.vue';
import { onMounted, ref } from 'vue';
import myAxios from '../utils/myAxios';
import { useRouter, useRoute } from 'vue-router';
import type { UserType } from '../models/user.d';


const router = useRouter();
const route = useRoute();

const userList = ref<UserType[]>([]);
const userRequest = ref({
    pageNum: 1,
    pageSize: 10,
});

onMounted(() => {
    console.log('用户搜索请求:', userRequest.value);
    // 获取用户列表
    getUserList();
});
const getUserList = async () => {
    const res = await myAxios.post('/user/search', userRequest.value);
    console.log('用户列表响应:', res);
    userList.value = res.data;
    userList.value.forEach(item => {
         if(typeof item.tags === 'string'){
            item.tags = JSON.parse(item.tags);
         }
    })
    console.log('用户列表:', userList.value);
}
</script>
<style scoped>
.user-result-page {
    padding: 0 0 136px 0;
}
</style>