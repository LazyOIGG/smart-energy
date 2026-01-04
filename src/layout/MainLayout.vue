<template>
  <el-container style="height: 100vh">
    <el-aside width="200px" style="background:#fff;border-right:1px solid #eee">
      <div style="padding:16px;font-weight:bold;font-size:16px;text-align:center">
        智慧能耗平台
      </div>
      <el-menu router :default-active="$route.path">
        <el-menu-item index="/building">🏢 建筑管理</el-menu-item>
        <el-menu-item index="/device">🔌 设备管理</el-menu-item>
        <el-menu-item index="/stats">📊 统计分析</el-menu-item>
        <el-menu-item index="/alarm">🚨 告警记录</el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header
        style="background:#fff;border-bottom:1px solid #eee;display:flex;align-items:center;justify-content:space-between"
      >
        <div>欢迎使用</div>
        <el-button type="danger" size="small" @click="logout">退出登录</el-button>
      </el-header>

      <el-main style="background:#f5f7fa">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { useRouter } from "vue-router";

const router = useRouter();

const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  router.push("/login");
};
</script>
