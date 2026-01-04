import request from "@/utils/request";

// 获取建筑列表
export function listBuildings() {
  return request.get("/api/buildings");
}

// 获取单个建筑
export function getBuilding(id) {
  return request.get(`/api/buildings/${id}`);
}

// 新增建筑
export function addBuilding(data) {
  return request.post("/api/buildings", data);
}

// 更新建筑
export function updateBuilding(id, data) {
  return request.put(`/api/buildings/${id}`, data);
}

// 删除建筑
export function deleteBuilding(id) {
  return request.delete(`/api/buildings/${id}`);
}
