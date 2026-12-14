export type LatLng = {
  lat: number;
  lng: number;
};

export type ServiceTrackingStatus =
  | "scheduled"
  | "sharing"
  | "finished"
  | "cancelled";

export type ServiceTrackingPayload = {
  providerId: number;
  serviceName: string;
  clientName: string;
  serviceAddress: string;
  serviceLocation?: LatLng;
  scheduledDate?: string;
  scheduledTime?: string;
};

export type ServiceTrackingRecord = ServiceTrackingPayload & {
  status: ServiceTrackingStatus;
  providerLocation?: LatLng;
  startedAt?: string;
  updatedAt: string;
};

export type ServiceTrackingMap = Record<
  string,
  ServiceTrackingRecord
>;

const normalize = (value: string) =>
  value.trim().toLocaleLowerCase("pt-BR");

export const createTrackingKey = (
  providerId: number,
  serviceName: string
) => `${providerId}:${normalize(serviceName)}`;

export const isScheduledForToday = (
  scheduledDate?: string,
  now = new Date()
) => {
  if (!scheduledDate) {
    return false;
  }

  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");

  return scheduledDate === today;
};

export const startServiceTracking = (
  previous: ServiceTrackingRecord | undefined,
  payload: ServiceTrackingPayload,
  providerLocation: LatLng
): ServiceTrackingRecord => {
  const now = new Date().toISOString();

  return {
    ...previous,
    ...payload,
    status: "sharing",
    providerLocation,
    startedAt: previous?.startedAt ?? now,
    updatedAt: now,
  };
};

export const createScheduledTracking = (
  payload: ServiceTrackingPayload
): ServiceTrackingRecord => ({
  ...payload,
  status: "scheduled",
  updatedAt: new Date().toISOString(),
});

export const updateProviderLocation = (
  previous: ServiceTrackingRecord,
  providerLocation: LatLng
): ServiceTrackingRecord => ({
  ...previous,
  providerLocation,
  updatedAt: new Date().toISOString(),
});

export const finishServiceTracking = (
  previous: ServiceTrackingRecord
): ServiceTrackingRecord => ({
  ...previous,
  status: "finished",
  providerLocation: undefined,
  updatedAt: new Date().toISOString(),
});

export const canClientSeeProvider = (
  record?: ServiceTrackingRecord
) =>
  record?.status === "sharing" &&
  Boolean(record.providerLocation);
