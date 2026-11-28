export type FieldErrors = Record<string, string>;

export class ApiError extends Error {
  public readonly status: number | null;
  public readonly code: string;
  public readonly fieldErrors: FieldErrors;

  constructor(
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

export const normalizeApiError = (
  status: number,
  payload: unknown,
): ApiError => {
  const body = payload as {
    detail?:
      | string
      | Array<{
          loc?: Array<string | number>;
          msg?: string;
        }>;
    message?: string;
    code?: string;
  } | null;

  if (Array.isArray(body?.detail)) {
    const fieldErrors: FieldErrors = {};

    for (const item of body.detail) {
      const field = item.loc?.at(-1);

      if (typeof field === "string" && item.msg) {
        fieldErrors[field] = item.msg;
      }
    }

    return new ApiError(
      status,
      body.code ?? `HTTP_${status}`,
      "Check that the fields are filled in correctly.",
      fieldErrors,
    );
  }

  const messages: Record<number, string> = {
    400: "Invalid request.",
    401: "Incorrect username or password.",
    403: "You do not have access to this action.",
    404: "Resource not found.",
    409: "A user with these details already exists.",
    422: "Check that the fields are filled in correctly.",
    500: "A server error occurred. Please try again later.",
  };

  return new ApiError(
    status,
    body?.code ?? `HTTP_${status}`,
    (typeof body?.detail === "string" && body.detail) ||
      body?.message ||
      messages[status] ||
      "The request failed",
  );
};
