import request from "@/utils/request";

export function getDevicePower10(deviceId) {
  return request.get("/api/stats/device/power10", {
    params: { deviceId },
  });
}
