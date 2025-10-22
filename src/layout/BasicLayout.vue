<template>
  <!-- 用响应式变量 dynamicTitle 绑定标题 -->
  <van-nav-bar :title="dynamicTitle" left-text="返回" left-arrow @click-left="onClickLeft" @click-right="onClickRight">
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

// 响应式标题变量，默认值取当前路由的标题
const dynamicTitle = ref(route.meta.title as string || '聚友');

// 监听路由变化，更新标题
watch(
  () => route.meta.title, // 监听路由元信息中的标题变化
  (newTitle) => {
    dynamicTitle.value = newTitle as string || '聚友'; // 兜底标题避免空值
  },
  { immediate: true } // 初始加载时立即执行一次
);

const onClickLeft = () => {
  router.back();
};

const onClickRight = () => {
  router.push('/search');
};
</script>

<style scoped>
.van-tabbar-item {
  color: #044892;
}
</style>