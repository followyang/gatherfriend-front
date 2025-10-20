import { defineStore } from 'pinia'
import { ref } from 'vue'
import  myAxios from '../utils/myAxios'
import type { UserType } from '../models/user.d.ts'

export const useUserStore = defineStore('user', () => {


    const user = ref({} as UserType)
    const getUser = async () => {
        const res = await myAxios.get('/user/get')
        console.log('getUser', res.data)
        user.value = res.data
        return res.data
    }
    const setUser = (obj: UserType) => (user.value = obj)
    return {  user, getUser, setUser }
},
    { persist: true }
)
