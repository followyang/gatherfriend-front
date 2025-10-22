import { createApp } from 'vue'
import router from './config/router.ts'
import { createPinia } from 'pinia'

import App from './App.vue'
import { Button, NavBar, Tabbar, Icon ,DatePicker, Toast, TimePicker} from 'vant'

const pinia = createPinia()
const app = createApp(App)
app.use(Button)
app.use(NavBar)
app.use(Tabbar)
app.use(Icon)
app.use(router)
app.use(pinia)
app.use(DatePicker)
app.use(Toast)
app.use(TimePicker)

app.mount('#app')
