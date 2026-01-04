import { createRouter, createWebHistory } from "vue-router";
import Login from "@/views/Login.vue";
import MainLayout from "@/layout/MainLayout.vue";

const routes = [
  { path: "/login", component: Login },
  {
    path: "/",
    component: MainLayout,
    redirect: "/building",
    children: [
      { path: "building", component: () => import("@/views/Building.vue") },
      { path: "device", component: () => import("@/views/Device.vue") },
      { path: "stats", component: () => import("@/views/Stats.vue") },
      { path: "alarm", component: () => import("@/views/Alarm.vue") },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem("token");

  if (to.path !== "/login" && !token) {
    next("/login");
  } else {
    next();
  }
});

export default router;