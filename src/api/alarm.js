import request from "@/utils/request";

export function listAlarms() {
  return request.get("/api/alarms");
}

export function listAlarmsByDevice(deviceId) {
  return request.get("/api/alarms/byDevice", {
    params: { deviceId },
  });
}

export function listAlarmsBySn(sn) {
  return request.get("/api/alarms/bySn", {
    params: { sn },
  });
}
