<template>
  <van-nav-bar title="聚友" left-text="返回" left-arrow @click-left="onClickLeft" @click-right="onClickRight">
    <template #right>
      <van-icon name="search" size="18" />
    </template>
  </van-nav-bar>

  <router-view></router-view>

  <van-tabbar route>
    <van-tabbar-item replace to="/" name="index" icon="home-o">主页</van-tabbar-item>
    <van-tabbar-item replace to="/team" name="team" icon="chat-o">队伍</van-tabbar-item>
    <van-tabbar-item replace to="/community" name="community" icon="friends-o">社区</van-tabbar-item>
    <van-tabbar-item replace to="/user" name="user" icon="setting-o">我的</van-tabbar-item>
  </van-tabbar>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute();




const onClickLeft = () => {
   router.back();
};

const onClickRight = () => {
    router.push('/search');
};

</script>
<style scoped>

.van-tabbar-item{
  color: #044892;
}

</style>
