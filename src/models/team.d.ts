/**
 * 队伍类别
 */
export type TeamType = {
    id: number;
    name: string;
    description: string;
    expireTime?: string | null;
    maxNum: number;
    password?: string,
    // todo 定义枚举值类型，更规范
    status: number;
    tags: string[]; // 修改为数组类型
    createTime: string;
    updateTime: string;
    createUser?: UserType;
    hasJoin: boolean;
    hasJoinNum: number;
    joinUserIds: any | null;
    userId: number;
    avatar?: string | null;
};