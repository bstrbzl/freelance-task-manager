import { OrderStatus } from "@/lib/generated/prisma/client";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export function assertNonEmptyString(value: unknown, fieldName: string, minLength = 1) {
  const normalized = String(value ?? "").trim();

  if (normalized.length < minLength) {
    throw new ApiError(`${fieldName} is required.`, 400);
  }

  return normalized;
}

export function parseOptionalString(value: unknown) {
  const normalized = String(value ?? "").trim();
  return normalized ? normalized : null;
}

export function assertNumberInRange(
  value: unknown,
  fieldName: string,
  min: number,
  max: number
) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
    throw new ApiError(`${fieldName} must be between ${min} and ${max}.`, 400);
  }

  return parsed;
}

export function assertPositiveNumber(value: unknown, fieldName: string) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new ApiError(`${fieldName} must be greater than 0.`, 400);
  }

  return parsed;
}

export function assertValidDate(value: unknown, fieldName: string) {
  const parsed = new Date(String(value ?? ""));

  if (Number.isNaN(parsed.getTime())) {
    throw new ApiError(`${fieldName} is invalid.`, 400);
  }

  return parsed;
}

export function assertOrderStatus(value: unknown) {
  const status = String(value ?? "NEW") as OrderStatus;

  if (!Object.values(OrderStatus).includes(status)) {
    throw new ApiError("Order status is invalid.", 400);
  }

  return status;
}

export function parseApiError(error: unknown, fallbackMessage: string) {
  if (error instanceof ApiError) {
    return { status: error.status, message: error.message };
  }

  return { status: 500, message: fallbackMessage };
}
