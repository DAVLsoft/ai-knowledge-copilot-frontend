export type FieldErrors = Record<string, string>;

export class ApiError extends Error {
  public readonly status: number | null;
  public readonly code: string;
  public readonly fieldErrors: FieldErrors;

  public constructor(
    status: number | null,
    code: string,
    message: string,
    fieldErrors: FieldErrors = {},
  ) {
    super(message);

    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

type ValidationDetailItem = {
  loc?: (string | number)[];
  msg?: string;
  message?: string;
  type?: string;
};

type ErrorPayload = {
  detail?: string | ValidationDetailItem[];
  details?: ValidationDetailItem[];
  message?: string;
  code?: string;
} | null;

const VALIDATION_TYPE_MESSAGES: Record<string, string> = {
  missing: "This field is required.",
  string_too_short: "Value is too short.",
  string_too_long: "Value is too long.",
  string_pattern_mismatch: "Invalid format.",
  uuid_parsing: "Invalid identifier.",
  int_parsing: "Must be a whole number.",
  extra_forbidden: "Unexpected field provided.",
  value_error: "Invalid value.",
  "value_error.email": "Enter a valid email address.",
};

const getValidationItemMessage = (
  item: ValidationDetailItem,
  fallbackDetail?: string,
): string => {
  if (typeof item.msg === "string" && item.msg.trim()) {
    return item.msg;
  }

  if (typeof item.message === "string" && item.message.trim()) {
    return item.message;
  }

  if (typeof item.type === "string") {
    if (VALIDATION_TYPE_MESSAGES[item.type]) {
      return VALIDATION_TYPE_MESSAGES[item.type];
    }

    if (item.type.includes("email")) {
      return "Enter a valid email address.";
    }
  }

  return fallbackDetail ?? "Invalid value.";
};

const extractFieldErrors = (
  items: ValidationDetailItem[],
  fallbackDetail?: string,
): FieldErrors => {
  const fieldErrors: FieldErrors = {};

  for (const item of items) {
    const field = item.loc?.at(-1);

    if (typeof field === "string") {
      fieldErrors[field] = getValidationItemMessage(item, fallbackDetail);
    }
  }

  return fieldErrors;
};

const STATUS_MESSAGES: Partial<Record<number, string>> = {
  400: "Invalid request.",
  401: "Authentication failed. Please check your credentials or log in again.",
  403: "You do not have access to this action.",
  404: "Resource not found.",
  409: "This request conflicts with the current state.",
  413: "The uploaded file is too large.",
  422: "Check that the fields are filled in correctly.",
  429: "Too many requests. Please wait a moment and try again.",
  500: "A server error occurred. Please try again later.",
  502: "The server received an invalid response upstream. Please try again.",
  503: "The service is temporarily unavailable. Please try again later.",
  504: "The request timed out on the server. Please try again.",
};

export const normalizeApiError = (
  status: number,
  payload: unknown,
): ApiError => {
  const body = payload as ErrorPayload;
  const detailText =
    typeof body?.detail === "string" && body.detail.trim()
      ? body.detail
      : undefined;

  let validationItems: ValidationDetailItem[] | null = null;
  if (Array.isArray(body?.details)) {
    validationItems = body.details;
  } else if (Array.isArray(body?.detail)) {
    validationItems = body.detail;
  }

  const fieldErrors = validationItems
    ? extractFieldErrors(validationItems, detailText)
    : {};

  const message =
    detailText ??
    (typeof body?.message === "string" && body.message.trim()
      ? body.message
      : undefined) ??
    (Object.keys(fieldErrors).length > 0
      ? "Check that the fields are filled in correctly."
      : undefined) ??
    STATUS_MESSAGES[status] ??
    (status >= 500
      ? "A server error occurred. Please try again later."
      : "The request failed.");

  return new ApiError(
    status,
    body?.code ?? `HTTP_${status}`,
    message,
    fieldErrors,
  );
};
