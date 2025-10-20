<template>
  <div class="register-page">
    <!-- 图片展示框 -->
    <div class="image-container">
      <img src="../assets/photo/登录页图片.png" alt="注册页图片" class="register-image" />
    </div>
    
    <!-- 注册表单 -->
    <div class="form-container">
      <h2 class="form-title">用户注册</h2>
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
          <van-field 
            v-model="checkPassword" 
            type="password" 
            name="校验" 
            label="确认密码" 
            placeholder="请再次输入密码"
            :rules="[{ required: true, message: '请再次填写密码' }]" 
          />
        </van-cell-group>
        <div class="button-container">
          <van-button round block type="primary" native-type="submit" class="register-button">
            注册
          </van-button>
        </div>
        <div class="login-link">
          <span>已有账号？</span>
          <router-link to="/user/login">立即登录</router-link>
        </div>
      </van-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import myAxios from '../utils/myAxios'

// 获取路由实例
const router = useRouter()

const userAccount = ref('')
const userPassword = ref('')
const checkPassword = ref('')

const onSubmit = async () => {
  console.log('提交表单:', { userAccount: userAccount.value, userPassword: userPassword.value })

  try {
    const res = await myAxios.post('/user/register', {
      userAccount: userAccount.value,
      userPassword: userPassword.value,
      checkPassword: checkPassword.value
    })
    
    // 先判断res是否为null或undefined
    if (!res) {
      console.log('接口返回数据为空，请检查后端逻辑')
      return
    }
    
    console.log('注册响应:', res)
    
    // 根据日志输出，code直接在res对象中，而不是res.data中
    if (res.data) {
      // 跳转到登录页面
      console.log('注册成功:', res.data?.message || '注册成功')
      router.push('/user/login')
    } else {
      console.log('注册失败:', res.data?.message || '注册失败')
    }
  } catch (error) {
    console.error('注册请求出错:', error)
  }
}
</script>
<style scoped>
.register-page {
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

.register-image {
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

.register-button {
  background-color: #1976d2;
  border-color: #1976d2;
  height: 45px;
  font-size: 16px;
  font-weight: 500;
}

.register-button:hover {
  background-color: #1565c0;
  border-color: #1565c0;
}

.login-link {
  text-align: center;
  margin-top: 20px;
  color: #666;
  font-size: 14px;
}

.login-link a {
  color: #1976d2;
  text-decoration: none;
  margin-left: 5px;
}

.login-link a:hover {
  text-decoration: underline;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .register-page {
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