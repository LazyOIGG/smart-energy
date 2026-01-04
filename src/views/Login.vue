<template>
  <div class="login-page">
    <el-card class="login-box">
      <h2 style="text-align:center;margin-bottom:20px">智慧能耗平台登录</h2>

      <el-form :model="form" label-width="80px">
        <el-form-item label="用户名">
          <el-input v-model="form.username" placeholder="请输入用户名" />
        </el-form-item>

        <el-form-item label="密码">
          <el-input v-model="form.password" type="password" placeholder="请输入密码" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" style="width:100%" @click="handleLogin">
            登录
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { reactive } from "vue";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { login } from "@/api/auth";

const router = useRouter();

const form = reactive({
  username: "",
  password: "",
});

const handleLogin = async () => {
  if (!form.username || !form.password) {
    ElMessage.warning("请输入用户名和密码");
    return;
  }

  try {
    // request.js 已自动解包，返回的就是 LoginResp
    const res = await login(form);

    localStorage.setItem("token", res.token);
    localStorage.setItem("role", res.role);

    ElMessage.success("登录成功！");
    router.push("/building");
  } catch (err) {
    console.error(err);
  }
};
</script>

<style scoped>
.login-page {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #f5f7fa;
}
.login-box {
  width: 360px;
}
</style>
