/**
 * Core API Client Primitive Types
 * High-performance, type-safe primitives for API communication
 *
 * UPDATED: Aligned with backend storex.Paginated structure
 */

// ============================================================================
// Pagination Types (matches storex.Paginated backend structure)
// ============================================================================

export interface PaginationParams {
  page?: number;
  page_size?: number;
}

/**
 * Matches storex.Page from backend:
 * - Number -> "page" in JSON
 * - Size -> "page_size" in JSON
 * - Total -> "total" in JSON
 * - Pages -> "pages" in JSON
 */
export interface PaginationMeta {
  page: number;
  page_size: number;
  total: number;
  pages: number;
}

/**
 * Matches storex.Paginated from backend:
 * - Data -> "data" in JSON
 * - Page -> "pagination" in JSON (contains PaginationMeta)
 * - Empty -> "empty" in JSON
 */
export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
  empty: boolean;
}

// ============================================================================
// API Response Types
// ============================================================================

export interface ApiResponse<T = unknown> {
  data: T;
  status: number;
  headers: Headers;
  timestamp: number;
}

export interface ApiErrorResponse {
  error: {
    message: string;
    code?: string;
    details?: Record<string, unknown>;
    stack?: string;
  };
  status: number;
  timestamp: number;
}

// ============================================================================
// Request Configuration
// ============================================================================

export interface RequestConfig extends Omit<RequestInit, "cache"> {
  params?: Record<string, string | number | boolean | null | undefined>;
  timeout?: number;
  retries?: number;
  retryDelay?: number;
  retryCondition?: (error: ApiError) => boolean;
  validateStatus?: (status: number) => boolean;
  onUploadProgress?: (progress: ProgressEvent) => void;
  onDownloadProgress?: (progress: ProgressEvent) => void;
  dedupe?: boolean;
  cacheResponse?: boolean;
  cacheTTL?: number;
}

// ============================================================================
// Error Types
// ============================================================================

export class ApiError extends Error {
  public readonly status: number;
  public readonly code?: string;
  public readonly details?: Record<string, unknown>;
  public readonly response?: Response;
  public readonly timestamp: number;

  constructor(
    message: string,
    status: number,
    options?: {
      code?: string;
      details?: Record<string, unknown>;
      response?: Response;
    },
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = options?.code;
    this.details = options?.details;
    this.response = options?.response;
    this.timestamp = Date.now();
    //@ts-expect-error Esto funca solo cuando es v8
    if (typeof Error.captureStackTrace === "function") {
      //@ts-expect-error Esto funca solo cuando es v8
      Error.captureStackTrace(this, ApiError);
    }
  }

  public isClientError(): boolean {
    return this.status >= 400 && this.status < 500;
  }

  public isServerError(): boolean {
    return this.status >= 500;
  }

  public isNetworkError(): boolean {
    return this.status === 0;
  }

  public isTimeout(): boolean {
    return this.code === "TIMEOUT" || this.status === 408;
  }

  public isUnauthorized(): boolean {
    return this.status === 401;
  }

  public isForbidden(): boolean {
    return this.status === 403;
  }

  public isNotFound(): boolean {
    return this.status === 404;
  }
}

export class NetworkError extends ApiError {
  constructor(message: string = "Network request failed") {
    super(message, 0, { code: "NETWORK_ERROR" });
    this.name = "NetworkError";
  }
}

export class TimeoutError extends ApiError {
  constructor(message: string = "Request timeout") {
    super(message, 408, { code: "TIMEOUT" });
    this.name = "TimeoutError";
  }
}

export class AbortError extends ApiError {
  constructor(message: string = "Request aborted") {
    super(message, 0, { code: "ABORTED" });
    this.name = "AbortError";
  }
}

// ============================================================================
// Interceptor Types
// ============================================================================

export interface RequestInterceptor {
  onFulfilled?: (
    config: RequestConfig,
  ) => RequestConfig | Promise<RequestConfig>;
  onRejected?: (error: unknown) => unknown;
}

export interface ResponseInterceptor<T = unknown> {
  onFulfilled?: (
    response: ApiResponse<T>,
  ) => ApiResponse<T> | Promise<ApiResponse<T>>;
  onRejected?: (error: ApiError) => ApiError | Promise<ApiError>;
}

// ============================================================================
// Cache Types
// ============================================================================

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

export interface CacheStrategy {
  get<T>(key: string): CacheEntry<T> | null;
  set<T>(key: string, value: T, ttl: number): void;
  delete(key: string): void;
  clear(): void;
  has(key: string): boolean;
}

// ============================================================================
// HTTP Method Types
// ============================================================================

export type HttpMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "PATCH"
  | "DELETE"
  | "HEAD"
  | "OPTIONS";

// ============================================================================
// Utility Types
// ============================================================================

export type QueryParams = Record<
  string,
  string | number | boolean | null | undefined | string[] | number[]
>;

export interface RequestMetrics {
  startTime: number;
  endTime?: number;
  duration?: number;
  retries: number;
  cached: boolean;
}
