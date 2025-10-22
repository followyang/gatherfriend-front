//定义一些路由
import { createRouter, createWebHistory } from 'vue-router'
import Index from "../pages/Index.vue";
import Team from "../pages/TeamPage.vue";
import User from "../pages/UserPage.vue";
import Search from "../pages/SearchPage.vue";
import UserEdit from "../pages/UserEditPage.vue";
// 请检查文件路径是否正确，确认 "../pages/UserResultPage.vue" 文件是否存在
// 若文件实际名称或路径不同，请修改以下导入语句
import UserResult from "../pages/UserResultPage.vue";
import UserLogin from "../pages/UserLoginPage.vue"; 
import TeamPage from "../pages/TeamPage.vue";
import TeamAdd from "../pages/TeamAddPage.vue";
import UserRegister from "../pages/UserRegisterPage.vue";
import Community from "../pages/CommunityPage.vue";
import TeamResult from "../pages/TeamResultPage.vue";
import UserChat from "../pages/UserChatPage.vue";
import FindPasswordPage from "../pages/FindPasswordPage.vue";
import TeamUpdate from "../pages/TeamUpdatePage.vue";
import TeamChat from "../pages/TeamChatPage.vue"
import CarMatch from '../pages/CarMatch.vue';


const routes = [
    { path: '/', component: Index, meta: { title: '聚友' } }, // 主页标题
    { path: '/team', component: TeamPage, meta: { title: '队伍' } }, // 队伍页面标题
    { path: '/team/add', component: TeamAdd, meta: { title: '创建队伍' } },
    { path: '/user', component: User, meta: { title: '我的' } },
    { path: '/search', component: Search, meta: { title: '搜索' } },
    { path: '/user/edit', component: UserEdit, meta: { title: '编辑资料' } },
    { path: '/user/list', component: UserResult, meta: { title: '用户列表' } },
    { path: '/user/login', component: UserLogin, meta: { title: '登录' } },
    { path: '/user/register', component: UserRegister, meta: { title: '注册' } },
    { path: '/community', component: Community, meta: { title: '社区' } },
    { path: '/findPassword', component: FindPasswordPage, meta: { title: '找回密码' } },
    { path: '/team/result', component: TeamResult, meta: { title: '队伍搜索结果' } },
    { path: '/user/chat/:userId', component: UserChat, meta: { title: '聊天' } },
    { path: '/team/update/:teamId', component: TeamUpdate, meta: { title: '编辑队伍' } },
    { path: '/team/chat/:teamId', component: TeamChat, meta: { title: '队伍聊天' } },
    { path: '/car/match', component: CarMatch, meta: { title: '拼车匹配' } } // 拼车页面标题
];

// 创建路由实例
const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes
});

export default router;