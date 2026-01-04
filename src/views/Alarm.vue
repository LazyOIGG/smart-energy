<template>
  <el-card>
    <div class="toolbar">
      <h3 style="margin: 0">告警记录</h3>

      <div class="filters">
        <el-input
          v-model="sn"
          placeholder="输入设备SN查询"
          style="width: 240px"
          clearable
          @keyup.enter="queryBySn"
        />

        <el-input-number
          v-model="deviceId"
          :min="1"
          placeholder="设备ID"
          style="width: 180px"
        />

        <el-button type="primary" @click="queryBySn">按SN查询</el-button>
        <el-button type="primary" @click="queryByDeviceId">按设备ID查询</el-button>

        <el-button @click="resetQuery">清空</el-button>
        <el-button @click="loadAlarms">刷新</el-button>
      </div>
    </div>

    <el-table :data="alarmList" border stripe style="width: 100%">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="deviceId" label="设备ID" width="100" />

      <el-table-column prop="deviceSn" label="设备SN" min-width="180" />
      <el-table-column prop="deviceName" label="设备名称" min-width="160" />

      <el-table-column prop="alarmType" label="告警类型" width="160">
        <template #default="{ row }">
          <el-tag v-if="row.alarmType === 'OVERLOAD'" type="danger">OVERLOAD</el-tag>
          <el-tag v-else type="warning">VOLTAGE_ABNORMAL</el-tag>
        </template>
      </el-table-column>

      <el-table-column prop="alarmValue" label="告警数值" width="120" />

      <el-table-column prop="detail" label="详情" min-width="240" />

      <el-table-column prop="triggeredAt" label="触发时间" min-width="180" />
    </el-table>
  </el-card>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { listAlarms, listAlarmsByDevice, listAlarmsBySn } from "@/api/alarm";

const alarmList = ref([]);

const sn = ref("");
const deviceId = ref(null);

const loadAlarms = async () => {
  try {
    alarmList.value = await listAlarms();
  } catch (err) {
    console.error(err);
  }
};

onMounted(() => {
  loadAlarms();
});

const queryBySn = async () => {
  if (!sn.value) {
    ElMessage.warning("请输入设备SN");
    return;
  }
  try {
    alarmList.value = await listAlarmsBySn(sn.value);
    if (alarmList.value.length === 0) {
      ElMessage.info("未查询到告警记录");
    }
  } catch (err) {
    console.error(err);
  }
};

const queryByDeviceId = async () => {
  if (!deviceId.value) {
    ElMessage.warning("请输入设备ID");
    return;
  }
  try {
    alarmList.value = await listAlarmsByDevice(deviceId.value);
    if (alarmList.value.length === 0) {
      ElMessage.info("未查询到告警记录");
    }
  } catch (err) {
    console.error(err);
  }
};

const resetQuery = async () => {
  sn.value = "";
  deviceId.value = null;
  await loadAlarms();
};
</script>

<style scoped>
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 15px;
  gap: 10px;
  flex-wrap: wrap;
}

.filters {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
</style>
