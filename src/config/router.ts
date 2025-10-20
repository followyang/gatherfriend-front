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
    { path: '/', component: Index },
    { path: '/team', component: TeamPage },
    { path: '/team/add', component: TeamAdd },
    { path: '/user', component: User },
    { path: '/search', component: Search },
    { path: '/user/edit', component: UserEdit },
    { path: '/user/list', component: UserResult },
    { path: '/user/login', component: UserLogin },
    { path: '/user/register', component: UserRegister },
    { path: '/community', component: Community },
    { path: '/findPassword', component: FindPasswordPage },
    { path: '/team/result', component: TeamResult },
    { path: '/user/result', component: UserResult },
    { path: '/user/chat/:userId', component: UserChat },
    { path: '/team/update/:teamId', component: TeamUpdate },
    { path: '/team/chat/:teamId', component: TeamChat },
    { path: '/car/match' , component : CarMatch}

]

// 创建路由实例
const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes
});

export default router;