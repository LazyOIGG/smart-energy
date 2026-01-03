import {createRouter, createWebHistory} from 'vue-router'

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: '/',
            redirect: '/index'
        },
        {
            path: '/profile',
            name: 'profile',
            component: () => import('../views/Profile.vue')
        }
    ]
})

export default router