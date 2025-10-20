<template>
  <div class="login-page">
    <!-- 图片展示框 -->
    <div class="image-container">
      <img src="../assets/photo/登录页图片.png" alt="登录页图片" class="login-image" />
    </div>
    
    <!-- 登录表单 -->
    <div class="form-container">
      <h2 class="form-title">用户登录</h2>
      <van-form @submit="onSubmit">
        <van-cell-group inset>
          <van-field 
            v-model="userAccount" 
            name="用户名" 
            label="用户名" 
            placeholder="请输入用户名"
            :rules="[{ required: true, message: '请填写用户名' }]" 
          />
          <van-field 
            v-model="userPassword" 
            type="password" 
            name="密码" 
            label="密码" 
            placeholder="请输入密码"
            :rules="[{ required: true, message: '请填写密码' }]" 
          />
        </van-cell-group>
        <div class="button-container">
          <van-button round block type="primary" native-type="submit" class="login-button">
            登录
          </van-button>
        </div>
        <div class="register-link">
          <span>还没有账号？</span>
          <router-link to="/user/register">立即注册</router-link>
        </div>
      </van-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import myAxios from '../utils/myAxios'
import { useRouter } from 'vue-router'

// 获取路由实例
const router = useRouter()

const userAccount = ref('')
const userPassword = ref('')
const onSubmit = async () => {
    console.log('提交表单:', { userAccount: userAccount.value, userPassword: userPassword.value })
    try {
        const res = await myAxios.post('/user/login', {
            userAccount: userAccount.value,
            userPassword: userPassword.value
        })
        // 再判断res.data.code是否为0
        if (res.data) { 
            // 跳转到首页
            router.push('/')
        } else {
            console.log('登录失败:', res.data?.message || '登录失败')
        }
    } catch (error) {
        console.error('登录请求出错:', error)
    }
}
</script>
<style scoped>
.login-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding: 20px;
}

.image-container {
  width: 100%;
  max-width: 300px;
  margin: 0 auto 30px auto;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.login-image {
  width: 100%;
  height: auto;
  display: block;
}

.form-container {
  max-width: 400px;
  margin: 0 auto;
  background: white;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.form-title {
  text-align: center;
  margin-bottom: 25px;
  color: #333;
  font-size: 24px;
  font-weight: 500;
}

.button-container {
  margin: 20px 0;
}

.login-button {
  background-color: #1976d2;
  border-color: #1976d2;
  height: 45px;
  font-size: 16px;
  font-weight: 500;
}

.login-button:hover {
  background-color: #1565c0;
  border-color: #1565c0;
}

.register-link {
  text-align: center;
  margin-top: 20px;
  color: #666;
  font-size: 14px;
}

.register-link a {
  color: #1976d2;
  text-decoration: none;
  margin-left: 5px;
}

.register-link a:hover {
  text-decoration: underline;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .login-page {
    padding: 15px;
  }
  
  .image-container {
    max-width: 250px;
    margin-bottom: 20px;
  }
  
  .form-container {
    padding: 20px;
  }
  
  .form-title {
    font-size: 20px;
  }
}
</style>