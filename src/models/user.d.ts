/**
 * 用户类别
 */
export type UserType = {
    id: number;
    username: string;
    userAccount: string;
    avatarUrl?: string | null; // 修改为avatar，与后端数据一致
    profile?: string;
    gender: number;
    phone: string;
    email: string;
    userStatus: number;
    userRole: number;
    tags: string; // 后端返回的是字符串，需要解析
    createTime: string | null;
    updateTime: string | null;
};
