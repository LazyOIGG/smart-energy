<template>
  <el-card>
    <!-- 顶部工具栏 -->
    <div class="toolbar">
      <h3 style="margin: 0">建筑管理</h3>
      <el-button type="primary" @click="openAddDialog">新增建筑</el-button>
    </div>

    <!-- 建筑表格 -->
    <el-table :data="buildingList" border stripe style="width: 100%">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="name" label="建筑名称" min-width="160" />

      <el-table-column prop="locationCode" label="位置编号" width="120" />

      <el-table-column prop="floors" label="楼层数" width="90" />

      <el-table-column prop="usageType" label="用途分类" width="120" />

      <el-table-column prop="createdAt" label="创建时间" min-width="180" />

      <el-table-column label="操作" width="220" fixed="right">
        <template #default="{ row }">
          <el-button size="small" type="primary" @click="openEditDialog(row)">
            编辑
          </el-button>
          <el-button size="small" type="danger" @click="handleDelete(row.id)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-card>

  <!-- 新增/编辑弹窗 -->
  <el-dialog v-model="dialogVisible" :title="dialogTitle" width="520px">
    <el-form :model="form" label-width="100px">
      <el-form-item label="建筑名称" required>
        <el-input v-model="form.name" placeholder="如：力行楼 / 楸苑3号楼" />
      </el-form-item>

      <el-form-item label="位置编号">
        <el-input v-model="form.locationCode" placeholder="如：BLD01" />
      </el-form-item>

      <el-form-item label="楼层数">
        <el-input-number v-model="form.floors" :min="1" :max="200" />
      </el-form-item>

      <el-form-item label="用途分类">
        <el-select v-model="form.usageType" placeholder="请选择用途" filterable allow-create>
          <el-option label="宿舍" value="宿舍" />
          <el-option label="教学楼" value="教学楼" />
          <el-option label="实验楼" value="实验楼" />
          <el-option label="图书馆" value="图书馆" />
          <el-option label="行政办公" value="行政办公" />
        </el-select>
      </el-form-item>

      <!-- 创建时间只显示 -->
      <el-form-item v-if="form.createdAt" label="创建时间">
        <el-input v-model="form.createdAt" disabled />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="handleSubmit">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { listBuildings, addBuilding, updateBuilding, deleteBuilding } from "@/api/building";

const buildingList = ref([]);

const dialogVisible = ref(false);
const dialogTitle = ref("新增建筑");

// 注意：字段名使用 DTO 的驼峰格式（前端常用）
// 后端如果是 entity/DTO 直接返回 json，通常会返回驼峰（locationCode）
const form = reactive({
  id: null,
  name: "",
  locationCode: "",
  floors: 1,
  usageType: "",
  createdAt: "",
});

// 加载建筑列表
const loadBuildings = async () => {
  try {
    buildingList.value = await listBuildings();
  } catch (err) {
    console.error(err);
  }
};

onMounted(() => {
  loadBuildings();
});

// 打开新增弹窗
const openAddDialog = () => {
  dialogTitle.value = "新增建筑";
  Object.assign(form, {
    id: null,
    name: "",
    locationCode: "",
    floors: 1,
    usageType: "",
    createdAt: "",
  });
  dialogVisible.value = true;
};

// 打开编辑弹窗
const openEditDialog = (row) => {
  dialogTitle.value = "编辑建筑";
  Object.assign(form, row); // row 对应 BuildingDTO
  dialogVisible.value = true;
};

// 提交新增/编辑
const handleSubmit = async () => {
  if (!form.name) {
    ElMessage.warning("建筑名称不能为空");
    return;
  }

  // 发送给后端的字段要和 Entity 一致（下划线/驼峰取决于后端接收）
  // SpringBoot + Jackson 一般用驼峰（locationCode）就可以映射到 location_code
  const payload = {
    name: form.name,
    locationCode: form.locationCode,
    floors: form.floors,
    usageType: form.usageType,
  };

  try {
    if (form.id) {
      await updateBuilding(form.id, payload);
      ElMessage.success("更新成功");
    } else {
      await addBuilding(payload);
      ElMessage.success("新增成功");
    }

    dialogVisible.value = false;
    loadBuildings();
  } catch (err) {
    console.error(err);
  }
};

// 删除建筑
const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm("确定删除该建筑吗？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消",
    });

    await deleteBuilding(id);
    ElMessage.success("删除成功");
    loadBuildings();
  } catch (err) {
    console.log("取消删除或出错", err);
  }
};
</script>

<style scoped>
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}
</style>
