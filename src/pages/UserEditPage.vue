<template>
  <div class="user-edit-container">

    <!-- 头像编辑区域 -->
    <div class="avatar-edit-section">
      <div class="avatar-upload-wrapper">
        <!-- 使用自定义上传按钮，不显示默认预览 -->
        <van-uploader v-model="avatarFileList" :multiple="false" :after-read="handleAvatarUpload"
          :before-read="beforeAvatarRead" :show-upload="false" :preview-size="0" :deletable="false">
          <div class="avatar-upload">
            <img v-if="userInfo.avatarUrl" :src="userInfo.avatarUrl" class="avatar" />
            <van-icon v-else name="photograph" size="48px" color="#999" />
            <div class="avatar-overlay">
              <van-icon name="plus" size="20px" color="#fff" />
            </div>
          </div>
        </van-uploader>
      </div>
    </div>



    <!-- 表单区域 -->
    <van-form @submit="onSubmit" ref="formRef">
      <van-cell-group inset>
        <van-field v-model="userInfo.username" name="username" label="用户名" :placeholder="userInfo.username || '请输入用户名'"
          :rules="[{ required: true, message: '请输入用户名' }]" />

        <van-field v-model="avatarUrlInput" name="avatarUrl" label="头像网址" type="textarea"
          :placeholder="userInfo?.avatarUrl || '请输入头像网址'" />
        <!-- 性别区域 -->
        <van-field v-model="gender" readonly label="性别" :placeholder="userInfo.gender === 1 ? '男' : '女'"
          @click="showPicker = true" />
        <van-popup v-model:show="showPicker" round position="bottom">
          <van-picker v-model="selectedValues" :columns="columns" @cancel="showPicker = false" @confirm="onConfirm" />
        </van-popup>


        <van-field v-model="inputTags" type="text" label="重选标签" @click="showTagsPopup = true"
          :placeholder="inputTags || '请选择个人标签'" />
        <van-popup v-model:show="showTagsPopup" round position="bottom">
          <van-field v-model="customTag" label="自定义标签" placeholder="请输入自定义标签" />
          <van-button type="primary" @click="addTeamTag(customTag)">添加标签</van-button>
          <van-tree-select v-model:active-id="activeTeamIds" v-model:main-active-index="activeTeamIndex"
            :items="TeamItems" />
        </van-popup>

        <van-field v-model="userInfo.profile" name="profile" label="个人简介" type="textarea"
          :placeholder="userInfo?.profile || '请输入个人简介'" rows="3" />


        <van-field v-model="userInfo.phone" name="phone" label="手机号" :placeholder="userInfo?.phone || '请输入手机号'"
          type="tel"
          :rules="[{ required: true, message: '请输入手机号' }, { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' }]" />

        <van-field v-model="userInfo.email" name="email" label="邮箱" :placeholder="userInfo?.email || '请输入邮箱'"
          type="email"
          :rules="[{ required: true, message: '请输入邮箱' }, { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: '请输入正确的邮箱' }]" />
      </van-cell-group>

      <div style="margin: 16px;">
        <van-button type="primary" block native-type="submit" :loading="submitting">保存修改</van-button>
      </div>
    </van-form>
  </div>
</template>

<script setup lang="ts">
import { ref,  onMounted } from 'vue';
import { useRouter } from 'vue-router';
import myAxios from '../utils/myAxios';
import type { UserType } from '../models/user';
import { useUserStore } from '../store/user';
import { watch } from 'vue';

const userStore = useUserStore();

// 路由实例
const router = useRouter();
const formRef = ref();

// 用户信息
const userInfo = ref<UserType>({
   id: 0,
   username: '',
   userAccount: '',
   avatarUrl: '',
   profile: '',
   gender:  1 ,
   phone: '',
   email: '',
   userStatus: 0,
   userRole: 0,
   tags: '',
   createTime: '',
   updateTime: '',
});

// 头像文件列表 - 定义明确的类型以避免运行时错误
interface UploadFile {
  url?: string;
  content?: string;
  name?: string;
  size?: number;
  type?: string;
}
const avatarFileList = ref<UploadFile[]>([]);




// 加载状态
const submitting = ref(false);
const loadingUserInfo = ref(true);

// 处理头像上传之前的校验
const beforeAvatarRead = (file: any) => {
  const isLt2M = file.size / 1024 / 1024 < 2;
  if (!isLt2M) {
    alert('文件大小不能超过 2MB');
    return false;
  }
  return true;
};

// 处理头像上传
const handleAvatarUpload = (file: any) => {
  // 确保每次只保留一张图片
  if (file.content) {
    // 清空现有列表并只添加新上传的图片
    avatarFileList.value = [{ content: file.content }];
    userInfo.value.avatarUrl = file.content;
  }
};

const gender = ref('');
const selectedValues = ref([]);
const avatarUrlInput = ref('');
/* 处理gender逻辑 */
const columns = [
  { text: '男', value: '男' },
  { text: '女', value: '女' },
];

const showPicker = ref(false);


const onConfirm = ({ selectedOptions }: any) => {
  showPicker.value = false;
  gender.value = selectedOptions[0].text;
  userInfo.value.gender = selectedOptions[0].value === '男' ? 1 : 2;
  console.log('onConfirm', gender.value, userInfo.value.gender);
};


// 获取用户信息（回显）
const fetchUserInfo = async () => {

  try {
    loadingUserInfo.value = true;
    const user = await userStore.getUser();

    console.log('获取到的用户数据:', user);
    if (user && typeof user === 'object') {
       // 正确赋值给ref的值属性
       userInfo.value = { ...user };
      
      // 如果有头像URL，设置到头像文件列表 - 正确访问ref对象的value属性
      if (userInfo.value.avatarUrl) {
        avatarFileList.value = [{ url: userInfo.value.avatarUrl }];
      }
    
      gender.value = userInfo.value.gender === 1 ? '男' : '女';
      avatarUrlInput.value = userInfo.value.avatarUrl || '';

      inputTags.value = JSON.parse(userInfo.value.tags).join(', ');
    } else {
      console.error('获取用户信息失败:','未知错误');
    }
  } catch (error) {
    console.error('获取用户信息出错:', error);
  } finally {
    loadingUserInfo.value = false;
  }
};

// 提交表单
const onSubmit = async () => {
  if (!formRef.value) return;
  
  try {
    // 使用类型断言来处理validate方法
    const form = formRef.value as any;
    if (form.validate) {
      await form.validate();
    }
    submitting.value = true;

    userInfo.value.tags = JSON.stringify(activeTeamIds.value);
    userInfo.value.avatarUrl = avatarUrlInput.value;
    
    const res = await myAxios.post('/user/update', userInfo.value);
    
    if (res.data) {
      alert('修改成功');
      router.back();
    } else {
      alert('修改失败: ' + ('未知错误'));
    }
  } catch (error) {
    console.error('提交表单出错:', error);
  } finally {
    submitting.value = false;
  }
};




/* 标签选择器逻辑 */
const showTagsPopup = ref(false)

/* 标签选择器逻辑 */
const activeTeamIds = ref([]);
const activeTeamIndex = ref(0);
const customTag = ref('');
const inputTags = ref('');
/* 标签树 */
const TeamItems = [
  {
    text: '运动',
    children: [
      { text: '蓝球', id: '篮球' },
      { text: '羽毛球', id: '羽毛球' },
      { text: '乒乓球', id: '乒乓球' },
      { text: '跑步', id: '跑步' },
      { text: '健身', id: '健身' },
      { text: '骑行', id: '骑行' },
      { text: '徒步', id: '徒步' },
    ],
  },
  {
    text: '学习',
    children: [
      { text: '四级', id: '四级' },
      { text: '六级', id: '六级' },
      { text: '期末', id: '期末' },
      { text: '高考', id: '高考' },
      { text: '工作', id: '工作' },
    ],
  },
  {
    text: '游戏',
    children: [
      { text: '王者', id: '王者' },
      { text: 'go', id: 'go' },
      { text: 'cs', id: 'cs' },
      { text: 'LOL', id: 'LOL' },
      { text: '和平精英', id: '和平精英' },
    ],
  },
  {
    text: ' 文艺 ',
    children: [
      { text: ' 摄影 ', id: '摄影' },
      { text: ' 绘画 ', id: '绘画' },
      { text: ' 写作 ', id: '写作' },
      { text: ' 手账 ', id: '手账' },
      { text: ' 陶艺 ', id: '陶艺' },
      { text: ' 篆刻 ', id: '篆刻' },
      { text: ' 插画 ', id: '插画' },
      { text: ' 短视频剪辑 ', id: '短视频剪辑' },
      { text: ' 剧本杀创作 ', id: '剧本杀创作' }
    ]
  },
  {
    text: ' 个人 ',
    children: [
      { text: ' 旅游 ', id: '旅游' },
      { text: ' 美食 ', id: '美食' },
      { text: ' 运动 ', id: '运动' },
      { text: ' 学习 ', id: '学习' },
      { text: ' 游戏 ', id: '游戏' },
      { text: ' 文艺 ', id: '文艺' },
      { text: ' 个人 ', id: '个人' },
    ]
  }
];
// 添加标签
const addTeamTag = (tag: string) => {
  if (tag) {
    activeTeamIds.value = [...activeTeamIds.value, tag as never];
  }
  customTag.value = '';
};
watch(activeTeamIds, (newTags) => {
  inputTags.value = newTags.join(', ')
});
// 页面加载时获取用户信息
onMounted(() => {
  fetchUserInfo();
});
</script>

<style scoped>
.user-edit-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.avatar-edit-section {
  padding: 20px 0;
  background-color: #fff;
  text-align: center;
}

.avatar-upload-wrapper {
  display: inline-block;
}

.avatar-upload {
  position: relative;
  width: 100px;
  height: 100px;
  border-radius: 50%;
  overflow: hidden;
  background-color: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 30px;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-hint {
    margin-top: 10px;
    color: #999;
    font-size: 14px;
  }
</style>