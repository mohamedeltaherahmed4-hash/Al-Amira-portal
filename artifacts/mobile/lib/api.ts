export const API_URL = 'https://alamiraphysiotherapy.freedev.app/api.php';

export type ApiRecord = Record<string, unknown>;

export class ApiError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
    this.name = 'ApiError';
  }
}

export function isRecord(value: unknown): value is ApiRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function messageFrom(value: unknown): string | null {
  if (!isRecord(value)) return null;
  for (const key of ['message', 'error', 'msg']) {
    const message = value[key];
    if (typeof message === 'string' && message.trim()) return message;
  }
  return null;
}

export async function apiRequest(
  action: string,
  options: { method?: 'GET' | 'POST'; params?: ApiRecord; body?: ApiRecord } = {},
): Promise<unknown> {
  const method = options.method ?? 'GET';
  const query = new URLSearchParams({ action });
  if (method === 'GET' && options.params) {
    Object.entries(options.params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim()) {
        query.set(key, String(value));
      }
    });
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}?${query.toString()}`, {
      method,
      headers: method === 'POST' ? { 'Content-Type': 'application/json' } : undefined,
      body: method === 'POST' ? JSON.stringify(options.body ?? {}) : undefined,
    });
  } catch {
    throw new ApiError('تعذر الاتصال بالخدمة. تحققي من اتصال الإنترنت ثم حاولي مرة أخرى.');
  }

  const text = await response.text();
  let payload: unknown = text;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    // Preserve non-JSON payloads so the error remains explicit.
  }

  if (!response.ok) {
    throw new ApiError(
      messageFrom(payload) ?? `تعذر إتمام الطلب (${response.status}).`,
      response.status,
    );
  }
  if (isRecord(payload) && (payload.success === false || payload.status === 'error')) {
    throw new ApiError(messageFrom(payload) ?? 'تعذر إتمام الطلب من الخدمة.');
  }
  return payload;
}

export function listFrom(payload: unknown, keys: string[]): ApiRecord[] {
  if (Array.isArray(payload)) return payload.filter(isRecord);
  if (!isRecord(payload)) return [];
  for (const key of keys) {
    if (Array.isArray(payload[key])) return payload[key].filter(isRecord);
  }
  if (isRecord(payload.data)) return listFrom(payload.data, keys);
  return [];
}

export function recordFrom(payload: unknown, keys: string[]): ApiRecord | null {
  if (!isRecord(payload)) return null;
  for (const key of keys) {
    if (isRecord(payload[key])) return payload[key];
  }
  if (isRecord(payload.data)) {
    return recordFrom(payload.data, keys) ?? payload.data;
  }
  return payload;
}

export function valueOf(record: ApiRecord, keys: string[]): string | null {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string' && value.trim()) return value;
    if (typeof value === 'number') return String(value);
  }
  return null;
}

export const VALID_STATUSES = [
  'pending',
  'confirmed',
  'waiting',
  'arrived',
  'in_session',
  'completed',
  'no_show',
  'cancelled',
] as const;

export type AppointmentStatus = (typeof VALID_STATUSES)[number];

export function appointmentStatus(record: ApiRecord): AppointmentStatus | null {
  const raw = valueOf(record, ['status', 'appointment_status']);
  if (raw && (VALID_STATUSES as readonly string[]).includes(raw.toLowerCase())) {
    return raw.toLowerCase() as AppointmentStatus;
  }
  return null;
}

export function idOf(record: ApiRecord, keys: string[] = ['id', 'appointment_id', 'appointmentId']): string | null {
  return valueOf(record, keys);
}