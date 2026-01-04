import request from "@/utils/request";

export function getLatestEnergy(deviceId) {
  return request.get("/api/energy/latest", {
    params: { deviceId },
  });
}

export function getRecentEnergy(deviceId, limit = 10) {
  return request.get("/api/energy/recent", {
    params: { deviceId, limit },
  });
}
