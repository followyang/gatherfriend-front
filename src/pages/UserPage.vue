<template>
    <van-cell-group title="我的信息">
        <van-cell title="找回密码" is-link to="/findPassword" />
        <van-cell title="修改个人信息" is-link to="/user/edit" />
    </van-cell-group>

    <van-cell-group title="我的好友">
        <van-cell title="好友请求" is-link to="/friend/request" />
        <van-cell title="我添加的好友" is-link to="/friend" />
    </van-cell-group>
    
    <van-cell-group title="我的队伍">
        <van-cell title="我加入的队伍" is-link to="/team/join" />
        <van-cell title="我创建的队伍" is-link to="/team/create" />

    </van-cell-group>



</template>

<script setup lang="ts">
import { ref } from 'vue'


</script>
<style scoped></style>
 
