<template>
  <el-card>
    <div class="toolbar">
      <h3 style="margin: 0">统计分析</h3>

      <div class="filters">
        <el-select
          v-model="deviceId"
          placeholder="选择设备"
          style="width: 280px"
          filterable
          clearable
        >
          <el-option
            v-for="d in deviceOptions"
            :key="d.id"
            :label="`${d.name} (${d.sn})`"
            :value="d.id"
          />
        </el-select>

        <el-button type="primary" @click="loadChart">查询</el-button>
        <el-button @click="reset">清空</el-button>
      </div>
    </div>

    <div style="height: 420px; width: 100%" ref="chartRef"></div>
  </el-card>
</template>

<script setup>
import { ref, nextTick, onMounted } from "vue";
import { ElMessage } from "element-plus";
import * as echarts from "echarts";

import { getDevicePower10 } from "@/api/stats";
import { listDevices } from "@/api/device";

const deviceId = ref(null);
const deviceOptions = ref([]);

const chartRef = ref(null);
let chartInstance = null;

const reset = () => {
  deviceId.value = null;
  if (chartInstance) chartInstance.clear();
};

const formatTime = (t) => {
  if (!t) return "";
  // t 可能是 "2025-01-01T12:30:00"
  return t.replace("T", " ").slice(0, 16); // 显示到分钟
};

const loadChart = async () => {
  if (!deviceId.value) {
    ElMessage.warning("请选择设备");
    return;
  }

  try {
    const points = await getDevicePower10(deviceId.value);

    if (!points || points.length === 0) {
      ElMessage.info("没有数据");
      return;
    }

    await nextTick();
    renderChart(points);
  } catch (err) {
    console.error(err);
  }
};

const renderChart = (points) => {
  if (!chartRef.value) return;

  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value);
  }

  const xData = points.map((p) => formatTime(p.time));
  const yData = points.map((p) => p.power);

  const option = {
    title: { text: "设备最近10次功率趋势" },
    tooltip: { trigger: "axis" },
    grid: { left: 40, right: 20, top: 60, bottom: 40 },
    xAxis: {
      type: "category",
      data: xData,
      axisLabel: { rotate: 30 },
    },
    yAxis: { type: "value" },
    series: [
      {
        name: "功率(W)",
        type: "line",
        data: yData,
        smooth: true,
      },
    ],
  };

  chartInstance.setOption(option);
};

const loadDeviceOptions = async () => {
  try {
    deviceOptions.value = await listDevices();
  } catch (err) {
    console.error(err);
  }
};

onMounted(() => {
  loadDeviceOptions();
});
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
