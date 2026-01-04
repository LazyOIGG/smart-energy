<template>
  <el-card>
    <div class="toolbar">
      <h3 style="margin: 0">设备管理</h3>
      <div>
        <el-button @click="refreshAll">刷新实时数据</el-button>
        <el-button type="primary" @click="openAddDialog">新增设备</el-button>
      </div>
    </div>

    <el-table ref="tableRef" :data="deviceList" border stripe style="width: 100%">
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column prop="name" label="设备名称" min-width="160" />
      <el-table-column prop="sn" label="SN序列号" min-width="170" />

      <el-table-column label="通讯状态" width="140">
        <template #default="{ row }">
          <el-tag v-if="row.status === 'ONLINE'" type="success">ONLINE</el-tag>
          <el-tag v-else type="danger">OFFLINE</el-tag>
        </template>
      </el-table-column>

      <el-table-column prop="pmax" label="Pmax(W)" width="110" />
      <el-table-column prop="buildingId" label="建筑ID" width="100" />
      <el-table-column prop="roomNo" label="房间号" width="90" />

      <el-table-column prop="active" label="有效" width="90">
        <template #default="{ row }">
          <el-tag v-if="row.active" type="success">是</el-tag>
          <el-tag v-else type="info">否</el-tag>
        </template>
      </el-table-column>

      <el-table-column label="电压(V)" width="110">
        <template #default="{ row }">
          <span>{{ row.latest?.voltage ?? "-" }}</span>
        </template>
      </el-table-column>

      <el-table-column label="电流(A)" width="110">
        <template #default="{ row }">
          <span>{{ row.latest?.current ?? "-" }}</span>
        </template>
      </el-table-column>

      <el-table-column label="功率(W)" width="110">
        <template #default="{ row }">
          <span>{{ row.latest?.power ?? "-" }}</span>
        </template>
      </el-table-column>

      <el-table-column label="累计(kWh)" width="120">
        <template #default="{ row }">
          <span>{{ row.latest?.totalKwh ?? "-" }}</span>
        </template>
      </el-table-column>

      <el-table-column label="采集时间" min-width="170">
        <template #default="{ row }">
          <span>{{ row.latest?.collectedAt ?? "-" }}</span>
        </template>
      </el-table-column>

      <el-table-column label="操作" width="380" fixed="right">
        <template #default="{ row }">
          <el-button size="small" type="primary" @click="openEditDialog(row)">编辑</el-button>

          <el-button size="small" type="success" @click="openChart(row)">
            曲线
          </el-button>

          <el-dropdown @command="(cmd) => changeStatus(row, cmd)">
            <el-button size="small" type="warning">
              状态
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="ONLINE">ONLINE</el-dropdown-item>
                <el-dropdown-item command="OFFLINE">OFFLINE</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>

          <el-button
            size="small"
            type="danger"
            :disabled="!row.active"
            @click="handleRemove(row.id)"
          >
            拆除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-card>

  <el-dialog v-model="dialogVisible" :title="dialogTitle" width="520px">
    <el-form :model="form" label-width="110px">
      <el-form-item label="设备名称" required>
        <el-input v-model="form.name" placeholder="如：宿舍智能电表-01" />
      </el-form-item>

      <el-form-item label="SN序列号" required>
        <el-input v-model="form.sn" placeholder="如：METER_QIU_301" :disabled="isEdit" />
      </el-form-item>

      <el-form-item label="额定功率Pmax" required>
        <el-input-number v-model="form.pmax" :min="1" :max="999999" />
      </el-form-item>

      <el-form-item label="所属建筑ID" required>
        <el-input-number v-model="form.buildingId" :min="1" />
      </el-form-item>

      <el-form-item label="房间号" required>
        <el-input v-model="form.roomNo" placeholder="如：301" />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="handleSubmit">确定</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="chartVisible" title="能耗折线图（最近数据）" width="800px">
    <div ref="chartRef" style="height: 380px; width: 100%"></div>
    <template #footer>
      <el-button @click="chartVisible = false">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, onMounted, onActivated, computed, nextTick } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import * as echarts from "echarts";

import {
  listDevices,
  addDevice,
  updateDevice,
  removeDevice,
  updateDeviceStatus,
} from "@/api/device";

import { getLatestEnergy, getRecentEnergy } from "@/api/energy";

const deviceList = ref([]);
const tableRef = ref(null);

const dialogVisible = ref(false);
const dialogTitle = ref("新增设备");

const form = reactive({
  id: null,
  name: "",
  sn: "",
  pmax: 1000,
  buildingId: null,
  roomNo: "",
});

const isEdit = computed(() => form.id !== null);

const chartVisible = ref(false);
const chartRef = ref(null);
let chartInstance = null;

const loadDevices = async () => {
  try {
    const list = await listDevices();
    deviceList.value = list;

    await loadLatestForDevices(list);

    await nextTick();
    tableRef.value?.doLayout();
    window.dispatchEvent(new Event("resize"));
  } catch (err) {
    console.error(err);
  }
};

const loadLatestForDevices = async (list) => {
  const tasks = list.map(async (d, index) => {
    try {
      const latest = await getLatestEnergy(d.id);
      deviceList.value[index] = { ...d, latest };
    } catch (e) {
      console.error("获取最新能耗失败 deviceId=", d.id, e);
      deviceList.value[index] = { ...d, latest: null };
    }
  });

  await Promise.all(tasks);
};

const refreshAll = async () => {
  await loadDevices();
  ElMessage.success("刷新完成");
};

onMounted(() => {
  loadDevices();
});

onActivated(() => {
  loadDevices();
});

const openAddDialog = () => {
  dialogTitle.value = "新增设备";
  Object.assign(form, {
    id: null,
    name: "",
    sn: "",
    pmax: 1000,
    buildingId: null,
    roomNo: "",
  });
  dialogVisible.value = true;
};

const openEditDialog = (row) => {
  dialogTitle.value = "编辑设备";
  Object.assign(form, {
    id: row.id,
    name: row.name,
    sn: row.sn,
    pmax: row.pmax,
    buildingId: row.buildingId,
    roomNo: row.roomNo,
  });
  dialogVisible.value = true;
};

const handleSubmit = async () => {
  if (!form.name || !form.sn || !form.buildingId || !form.roomNo) {
    ElMessage.warning("请填写完整信息");
    return;
  }

  try {
    if (form.id) {
      await updateDevice(form.id, {
        name: form.name,
        pmax: form.pmax,
        buildingId: form.buildingId,
        roomNo: form.roomNo,
      });
      ElMessage.success("更新成功");
    } else {
      await addDevice({
        name: form.name,
        sn: form.sn,
        pmax: form.pmax,
        buildingId: form.buildingId,
        roomNo: form.roomNo,
      });
      ElMessage.success("新增成功");
    }

    dialogVisible.value = false;
    await loadDevices();
  } catch (err) {
    console.error(err);
  }
};

const handleRemove = async (id) => {
  try {
    await ElMessageBox.confirm("拆除后该设备将变为无效(active=0)，确定继续？", "提示", {
      type: "warning",
    });

    await removeDevice(id);
    ElMessage.success("拆除成功");
    await loadDevices();
  } catch (err) {
    console.log(err);
  }
};

const changeStatus = async (row, status) => {
  try {
    await updateDeviceStatus(row.id, status);
    ElMessage.success("状态更新成功");
    await loadDevices();
  } catch (err) {
    console.error(err);
  }
};

const openChart = async (row) => {
  try {
    const records = await getRecentEnergy(row.id, 10);
    chartVisible.value = true;

    await nextTick();
    renderChart(records, row.name);
  } catch (err) {
    console.error(err);
  }
};

const renderChart = (records, title) => {
  if (!chartRef.value) return;

  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value);
    window.addEventListener("resize", () => {
      chartInstance && chartInstance.resize();
    });
  }

  const xData = records.map((r) => r.collectedAt);
  const power = records.map((r) => r.power);
  const voltage = records.map((r) => r.voltage);
  const current = records.map((r) => r.current);

  const option = {
    title: { text: title },
    tooltip: { trigger: "axis" },
    legend: { data: ["功率(W)", "电压(V)", "电流(A)"] },
    xAxis: { type: "category", data: xData },
    yAxis: { type: "value" },
    series: [
      { name: "功率(W)", type: "line", data: power },
      { name: "电压(V)", type: "line", data: voltage },
      { name: "电流(A)", type: "line", data: current },
    ],
  };

  chartInstance.setOption(option);
  setTimeout(() => chartInstance.resize(), 0);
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
