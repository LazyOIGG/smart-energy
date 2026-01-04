import request from "@/utils/request";

// 获取所有设备
export function listDevices() {
  return request.get("/api/devices");
}

// 获取有效设备（active=1）
export function listActiveDevices() {
  return request.get("/api/devices/active");
}

// 获取单个设备
export function getDevice(id) {
  return request.get(`/api/devices/${id}`);
}

// 新增设备
export function addDevice(data) {
  return request.post("/api/devices", data);
}

// 更新设备
export function updateDevice(id, data) {
  return request.put(`/api/devices/${id}`, data);
}

// 拆除设备（active=0）
export function removeDevice(id) {
  return request.put(`/api/devices/${id}/remove`);
}

// 修改设备状态（ONLINE/OFFLINE）
export function updateDeviceStatus(id, status) {
  return request.put(`/api/devices/${id}/status`, null, {
    params: { status },
  });
}
