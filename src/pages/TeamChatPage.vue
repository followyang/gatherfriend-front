<template>
    <div class="chat-layout">
        <!-- 导航栏 -->
        <div class="nav-bar">
            <van-nav-bar title="聊天" left-text="返回" left-arrow @click-left="onClickLeft" @click-right="onClickRight">
                <template #right>
                    <van-icon name="search" size="18" />
                </template>
            </van-nav-bar>
        </div>

        <div class="chat-container">
            <!-- 聊天消息列表 -->
            <div class="message-list" ref="messageListRef">
                <!-- 连接状态提示 -->
                <div v-if="!isConnected" class="status-message">
                    <van-loading size="small" /> 正在连接服务器...
                </div>

                <!-- 消息列表 -->
                <van-list class="message-container" v-model:loading="loading" :finished="finished" :offset="50"
                    @load="loadMoreMessages">
                    <!-- 系统消息 -->
                    <div class="system-message" v-for="(sysMsg, index) in systemMessages" :key="'sys-' + index">
                        <span>{{ sysMsg.content }}</span>
                    </div>

                    <!-- 用户消息 -->
                    <div v-for="(msg, index) in messages" :key="'msg-' + index">
                        <!-- 显示时间分隔线 -->
                        <div v-if="showTimeDivider(index)" class="time-divider">
                            <span>{{ msg.timestamp }}</span>
                        </div>

                        <!-- 自己发送的消息 -->
                        <div v-if="msg.isMy" class="message-item self-message">
                            <div class="message-content">
                                <div class="bubble self-bubble">
                                    <div class="message-text">{{ msg.text }}</div>
                                </div>
                            </div>
                            <van-image :src="msg.avatarUrl" class="avatar self-avatar" round />
                        </div>

                        <!-- 其他人发送的消息 -->
                        <div v-else class="message-item other-message">
                            <van-image :src="msg.avatarUrl" class="avatar" round />
                            <div class="message-content">
                                <div class="username">{{ msg.username || '用户' }}</div>
                                <div class="bubble other-bubble">
                                    <div class="message-text">{{ msg.text }}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </van-list>
            </div>
        </div>


        <!-- 输入区域 -->
        <div class="input-area">
            <van-field v-model="inputMessage" placeholder="输入消息..." :disabled="!isConnected" @keyup.enter="sendMessage"
                class="message-input" />
            <van-button type="primary" @click="sendMessage" :disabled="!isConnected || !inputMessage.trim()"
                class="send-button">
                发送
            </van-button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { showToast } from 'vant';
import { useUserStore } from '../store/user';
import type { UserType } from '../models/user'
import dayjs from 'dayjs';
import myAxios from '../utils/myAxios';



/**
 * 用户信息 VO（完整信息）
 */
interface UserVO {
    /** 用户 id */
    id: number;
    /** 用户昵称 */
    username: string;
    /** 账号 */
    userAccount: string;
    /** 用户头像 */
    avatarUrl?: string; // 可选，避免后端返回 null
    /** 性别（0-未知/1-男/2-女等，根据后端业务定义） */
    gender?: number;
    /** 电话 */
    phone?: string;
    /** 简介 */
    profile?: string;
    /** 邮箱 */
    email?: string;
    /** 标签列表（后端存 JSON 字符串，前端可解析为数组） */
    tags?: string; // 或解析为 string[]，根据前端处理方式
    /** 状态（0-正常） */
    userStatus: number;
    /** 创建时间（后端 Date 类型，前端接收为 ISO 字符串） */
    createTime: string;
    /** 更新时间 */
    updateTime: string;
    /** 用户角色（0-普通用户/1-管理员） */
    userRole: number;
}

interface ChatMessageVO {
    /** 发送方用户信息 */
    fromUser: UserVO;
    /** 接收方用户信息（私聊时有效，群聊可能为 null） */
    toUser?: UserVO | null;
    /** 团队 id（群聊时有效，私聊可能为 null 或 0） */
    teamId?: number | null;
    /** 消息文本内容 */
    text: string;
    /** 是否为当前登录用户发送的消息 */
    isMy: boolean;
    /** 消息类型（如 "TEXT"、"IMAGE"、"FILE" 等，根据后端定义） */
    messageType: string;
    /** 聊天类型（1-单聊/2-群聊等，根据后端业务定义） */
    chatType: number;
    /** 是否为管理员发送的消息 */
    isAdmin: boolean;
    /** 创建时间（ISO 字符串格式，如 "2023-06-19T12:00:00"） */
    createTime: string;
}
interface Message {
    avatarUrl?: string;
    username: string;
    isMy: boolean;
    text: string;
    messageType: string;
    timestamp: string;
    isAdmin: boolean;
}
const messages = ref<Message[]>([])
interface SystemMessage {
    content: string;
    timestamp: String;
}

const router = useRouter();

// WebSocket相关
const ws = ref<WebSocket | null>(null);
const isConnected = ref(false);
const reconnectAttempts = ref(0);
const maxReconnectAttempts = 5;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;




const systemMessages = ref<SystemMessage[]>([
    {
        content: '欢迎来到聊天室，您可以开始聊天了',
        timestamp: dayjs(Date.now()).format('YYYY-MM-DD HH:mm:ss')  // 约1小时前
    }
]);
const inputMessage = ref('');
const messageListRef = ref<HTMLElement>();

// 列表加载相关
const loading = ref(false);
const finished = ref(false);
// const page = ref(1);
// const pageSize = ref(20);

// 模拟数据
const defaultAvatar = 'https://picsum.photos/id/1012/200/200';
const WS_URL = 'ws://localhost:8080/api/chat';

const userStore = useUserStore();

const storeUser = ref<UserType>(userStore.user as UserType);

// 处理移动端键盘事件
const handleMobileKeyboard = () => {
    if (typeof window !== 'undefined') {
        // 监听视口高度变化（键盘弹出/收起）
        const handleResize = () => {
            const vh = window.innerHeight * 0.01;
            document.documentElement.style.setProperty('--vh', `${vh}px`);
        };

        // 初始设置
        handleResize();

        // 监听窗口大小变化
        window.addEventListener('resize', handleResize);
        window.addEventListener('orientationchange', handleResize);

        // 清理函数
        return () => {
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('orientationchange', handleResize);
        };
    }
};

// 初始化WebSocket连接
const initWebSocket = () => {
    try {
        // 关闭已存在的连接
        if (ws.value) {
            ws.value.close();
        }

        // 创建新连接
        ws.value = new WebSocket(WS_URL);

        // 连接成功
        ws.value.onopen = () => {
            console.log('WebSocket连接成功');
            isConnected.value = true;
            reconnectAttempts.value = 0;
            systemMessages.value.push({
                content: '已连接到服务器',
                timestamp: dayjs(Date.now()).format('YYYY-MM-DD HH:mm:ss')
            });
            scrollToBottom();
        };

        // 接收消息
        ws.value.onmessage = (event: MessageEvent) => {
            receivedMessage(event)
        };
        //接收消息方法
        const receivedMessage = (event: MessageEvent) => {
            console.log('接收到消息：', event.data);
            try {
                const messageData: ChatMessageVO = JSON.parse(event.data);
                console.log('解析后的消息数据：', messageData);
                const newMessage: Message = {
                    username: messageData.fromUser?.username || '用户',
                    text: messageData.text,
                    avatarUrl: messageData.fromUser?.avatarUrl || defaultAvatar,
                    isMy: messageData.isMy,
                    messageType: messageData.messageType,
                    isAdmin: messageData.isAdmin || false,
                    timestamp: messageData.createTime,
                };
                console.log('创建的新消息：', newMessage);
                messages.value.push(newMessage);
                scrollToBottom();
            } catch (error) {
                console.error('处理消息失败:', error);
                showToast('接收消息失败');
            }


        }

        // 连接关闭
        ws.value.onclose = (event) => {
            console.log('WebSocket连接关闭', event.code, event.reason);
            isConnected.value = false;

            // 尝试重连
            if (reconnectAttempts.value < maxReconnectAttempts) {
                reconnectAttempts.value++;
                const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.value - 1), 30000); // 指数退避重连

                systemMessages.value.push({
                    content: `连接已断开，${Math.floor(delay / 1000)}秒后尝试重连(${reconnectAttempts.value}/${maxReconnectAttempts})`,
                    timestamp: dayjs(Date.now()).format('YYYY-MM-DD HH:mm:ss')
                });

                reconnectTimer = setTimeout(() => {
                    initWebSocket();
                }, delay);
            } else {
                systemMessages.value.push({
                    content: '重连失败，请检查网络连接',
                    timestamp: dayjs(Date.now()).format('YYYY-MM-DD HH:mm:ss')
                });
            }

            scrollToBottom();
        };

        // 连接错误
        ws.value.onerror = (error) => {
            console.error('WebSocket错误:', error);
            isConnected.value = false;
            showToast('WebSocket连接错误');
        };

    } catch (error) {
        console.error('初始化WebSocket失败:', error);
        showToast('初始化连接失败');
    }
};



// 发送消息
const sendMessage = () => {
    const content = inputMessage.value.trim();
    if (!content || !isConnected.value || !ws.value) {
        return;
    }

    const { fromId, teamId } = getUserId();

    // 检查fromId是否有效
    if (!fromId) {
        console.error('fromId为空，无法发送消息');
        console.log('当前用户信息:', storeUser.value);
        showToast('用户信息不完整，请重新登录');
        return;
    }

    try {
        // 构建消息对象
        const messageObj = {
            fromId: fromId,
            teamId:teamId,
            text: content,
            type: 2
        };

        console.log('发送消息:', JSON.stringify(messageObj));
        console.log('fromId:', fromId, 'toId:', teamId);
        messages.value.push({
            username: storeUser.value.username,
            text: content,
            avatarUrl: storeUser.value.avatarUrl,
            isMy: true,
            messageType: "text",//暂时未使用
            isAdmin: storeUser.value.userRole === 1 ? true : false,
            timestamp: dayjs(Date.now()).format('YYYY-MM-DD HH:mm:ss')
        } as Message)

        // 发送消息到服务器
        ws.value.send(JSON.stringify(messageObj));





        // 清空输入框
        inputMessage.value = '';

        // 滚动到底部
        scrollToBottom();

    } catch (error) {
        console.error('发送消息失败:', error);
        showToast('发送消息失败');
    }
};

// 获取队伍ID的函数
const getUserId = () => {
    const teamId = Number(router.currentRoute.value.params.teamId);
    const fromId = storeUser.value?.id;
    return { fromId, teamId };
};
// 加载更多消息
const loadMoreMessages = async () => {
    try {
        loading.value = true;

        const { fromId, teamId } = getUserId();

        // 检查ID是否有效
        if (!fromId || !teamId) {
            console.log('用户ID无效，跳过加载消息');
            loading.value = false;
            finished.value = true;
            return;
        }

        const res = await myAxios.get('/chat/team', {
            params: {
                fromId: fromId,
                teamId: teamId
            }
        });

        if (res && res.data) {
            console.log('获取历史消息成功:', res.data);
            // 处理历史消息数据
            if (Array.isArray(res.data) && res.data.length > 0) {
                // 将历史消息添加到消息列表前面
                const historyMessages = res.data.map((msg: any) => ({
                    username: msg.fromUser.username || '用户',
                    text: msg.text,
                    avatarUrl: msg.fromUser.avatarUrl ,
                    isMy: msg.isMy,
                    messageType: msg.type || 'text',
                    isAdmin: false,
                    timestamp: msg.createTime || dayjs().format('YYYY-MM-DD HH:mm:ss')
                }));

                // 将历史消息插入到消息列表前面
                messages.value.unshift(...historyMessages);
            }
        }

        loading.value = false;
        finished.value = true;

        // 加载完成后滚动到底部
        scrollToBottom();

    } catch (error) {
        console.error('加载历史消息失败:', error);
        loading.value = false;
        finished.value = true;
        // 不显示错误提示，因为这是可选的加载功能
    }
};


// 判断是否显示时间分隔线
const timeStrToTimestamp = (timeStr: string): number => {
    return dayjs(timeStr).valueOf(); // valueOf() 返回毫秒级时间戳
};
const showTimeDivider = (index: number): boolean => {
    // 第一条消息一定显示时间分隔线
    if (index === 0) {
        return true;
    }

    const currentMsg: any = messages.value[index];
    const prevMsg: any = messages.value[index - 1];

    if (!currentMsg || !prevMsg) {
        return false;
    }


    // 如果当前消息和上一条消息的时间差超过5分钟，则显示时间分隔线
    const currentTime = timeStrToTimestamp(currentMsg.timestamp);
    const prevTime = timeStrToTimestamp(prevMsg.timestamp);

    // 校验转换结果是否有效（避免 Invalid Date 导致的 NaN）
    if (isNaN(currentTime) || isNaN(prevTime)) {
        return false;
    }

    // 计算时间差（毫秒）
    const timeDiff = currentTime - prevTime;
    return timeDiff > 5 * 60 * 1000; // 5分钟
};

// 滚动到底部
const scrollToBottom = () => {
    nextTick(() => {
        if (messageListRef.value) {
            messageListRef.value.scrollTop = messageListRef.value.scrollHeight;
        }
    });
};

// 初始化用户数据
const initUserData = async () => {
    try {
        console.log('初始化用户数据...');
        const userData = await userStore.getUser();
        storeUser.value = userData;
        console.log('用户数据加载完成:', userData);
        console.log('用户ID:', userData.id);
    } catch (error) {
        console.error('获取用户数据失败:', error);
        showToast('获取用户信息失败，请重新登录');
    }
};

// 移动端键盘处理清理函数
let mobileKeyboardCleanup: (() => void) | null = null;

// 组件挂载时初始化用户数据和WebSocket
onMounted(async () => {
    await initUserData();
    initWebSocket();
    // 加载历史消息
    await loadMoreMessages();
    // 初始化移动端键盘处理
    mobileKeyboardCleanup = handleMobileKeyboard() || null;
});

// 组件卸载时清理WebSocket连接和移动端键盘处理
onUnmounted(() => {
    if (reconnectTimer) {
        clearTimeout(reconnectTimer);
    }
    if (ws.value) {
        ws.value.close();
    }
    // 清理移动端键盘处理
    if (mobileKeyboardCleanup) {
        mobileKeyboardCleanup();
    }
});

const onClickRight = () => {
    router.back();
};

const onClickLeft = () => {
    router.back();
};
</script>



<style scoped>
.nav-bar {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 1000;
}

.input-area {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 1000;

}

.chat-container {
    height: 100vh;
    /* 回退值 */
    height: calc(var(--vh, 1vh) * 100);
    /* 使用动态视口高度 */
    display: flex;
    flex-direction: column;
    background-color: #f5f5f5;
    /* 为导航栏和输入框预留空间 */
    padding-top: 46px;
    /* 导航栏高度 */
    padding-bottom: 80px;
    /* 输入框高度 + 额外空间 */
}

.message-list {
    flex: 1;
    overflow-y: auto;
    padding: 10px;
    /* 确保消息列表可以滚动到底部 */
    min-height: 0;
    /* 添加额外的底部内边距，确保最后一条消息不被覆盖 */
    padding-bottom: 20px;
}

.status-message {
    text-align: center;
    color: #999;
    font-size: 1px;
}

.system-message {
    text-align: center;
    padding: 8px 0;
    margin: 5px 0;
}

.system-message span {
    display: inline-block;
    padding: 2px 10px;
    background-color: #e5e5e5;
    color: #666;
    font-size: 12px;
    border-radius: 10px;
}

/* 消息项样式 */
.message-item {
    display: flex;
    margin-bottom: 15px;
    align-items: flex-end;
}

/* 自己发送的消息 */
.self-message {
    justify-content: flex-end;
}

.self-avatar {
    margin-left: 0;
    margin-right: 0;
    order: 2;
}

.self-message .message-content {
    margin-right: 10px;
    order: 1;
}

/* 其他人发送的消息 */
.other-message {
    flex-direction: row;
}

.avatar {
    width: 44px;
    height: 44px;
    margin: 0 10px;
}

.message-content {
    display: flex;
    flex-direction: column;
    max-width: 70%;
}

.username {
    font-size: 12px;
    color: #999;
    margin-bottom: 4px;
    margin-left: 8px;
}

.bubble {
    position: relative;
    padding: 10px 15px;
    border-radius: 10px;
    word-wrap: break-word;
    word-break: break-all;
}

.self-bubble {
    background-color: #9eea6a;
    border-bottom-right-radius: 4px;
}

.other-bubble {
    background-color: #ffffff;
    border-bottom-left-radius: 4px;
}

.message-text {
    font-size: 14px;
    line-height: 1.5;
}

/* 时间分隔线样式 */
.time-divider {
    display: flex;
    justify-content: center;
    margin: 15px 0;
}

.time-divider span {
    background-color: #dcdcdc;
    color: #666;
    font-size: 12px;
    padding: 4px 12px;
    border-radius: 12px;
    white-space: nowrap;
}

.input-area {
    display: flex;
    padding: 10px;
    background-color: #ffffff;
    border-top: 1px solid #eee;
    align-items: flex-end;
    /* 移动端键盘适配 */
    transition: transform 0.3s ease;
}

/* 移动端键盘弹出时的适配 */
@media screen and (max-width: 768px) {
    .input-area {
        /* 当键盘弹出时，输入框会保持在键盘上方 */
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        z-index: 1000;
        /* 添加安全区域支持 */
        padding-bottom: max(10px, env(safe-area-inset-bottom));
    }

    .chat-container {
        /* 移动端时调整底部内边距 */
        padding-bottom: max(80px, calc(80px + env(safe-area-inset-bottom)));
    }
}

.message-input {
    flex: 1;
    margin-right: 10px;
}

.send-button {
    width: 80px;
}

/* 滚动条样式 */
.message-list::-webkit-scrollbar {
    width: 6px;
}

.message-list::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 3px;
}

.message-list::-webkit-scrollbar-thumb {
    background: #c1c1c1;
    border-radius: 3px;
}

.message-list::-webkit-scrollbar-thumb:hover {
    background: #a1a1a1;
}
</style>
