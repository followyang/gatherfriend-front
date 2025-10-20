<template>
    <component :is="currentLayout"></component>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import BasicLayout from './layout/BasicLayout.vue';
import ChatLayout from './layout/ChatLayout.vue';

const route = useRoute();

// 根据当前路由路径动态选择布局组件
const currentLayout = computed(() => {
    // 如果当前路径是聊天页面，则使用ChatLayout
    if (route.path === '/chat') {
        return ChatLayout;
    }
    // 其他页面继续使用BasicLayout
    return BasicLayout;
});
</script>

<style scoped></style>