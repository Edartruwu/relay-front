/**
 * High-Performance API Client
 * Features: Request deduplication, caching, retry logic, interceptors, timeout handling
 */

import { env } from "../env";
import type {
  CacheStrategy,
  CacheEntry,
  ApiResponse,
  RequestInterceptor,
  ResponseInterceptor,
  RequestConfig,
  HttpMethod,
  RequestMetrics,
  QueryParams,
} from "./types";

import { AbortError, ApiError, NetworkError, TimeoutError } from "./types";

// ============================================================================
// In-Memory Cache Implementation
// ============================================================================

class MemoryCache implements CacheStrategy {
  private cache = new Map<string, CacheEntry<unknown>>();
  private cleanupInterval: ReturnType<typeof setInterval>;

  constructor() {
    // Clean expired entries every 60 seconds
    this.cleanupInterval = setInterval(() => this.cleanup(), 60000);
  }

  get<T>(key: string): CacheEntry<T> | null {
    const entry = this.cache.get(key) as CacheEntry<T> | undefined;
    if (!entry) return null;

    const now = Date.now();
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }

    return entry;
  }

  set<T>(key: string, value: T, ttl: number): void {
    this.cache.set(key, {
      data: value,
      timestamp: Date.now(),
      ttl,
    });
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  has(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;

    const now = Date.now();
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key);
      }
    }
  }

  public destroy(): void {
    clearInterval(this.cleanupInterval);
    this.cache.clear();
  }
}

// ============================================================================
// API Client Configuration
// ============================================================================

export interface ApiClientConfig {
  baseURL?: string;
  apiKey?: string;
  timeout?: number;
  retries?: number;
  retryDelay?: number;
  headers?: HeadersInit;
  cache?: CacheStrategy;
  enableDeduplication?: boolean;
  enableCache?: boolean;
  defaultCacheTTL?: number;
}

// ============================================================================
// API Client Implementation
// ============================================================================

export class ApiClient {
  private baseURL: string;
  private apiKey: string;
  private defaultTimeout: number;
  private defaultRetries: number;
  private defaultRetryDelay: number;
  private defaultHeaders: HeadersInit;
  private cache: CacheStrategy;
  private enableDeduplication: boolean;
  private enableCache: boolean;
  private defaultCacheTTL: number;

  // In-flight request tracking for deduplication
  private inflightRequests = new Map<string, Promise<ApiResponse<unknown>>>();

  // Interceptor storage
  private requestInterceptors: RequestInterceptor[] = [];
  private responseInterceptors: ResponseInterceptor[] = [];

  constructor(config: ApiClientConfig = {}) {
    this.baseURL = config.baseURL ?? env.relayApiUrl;
    this.apiKey = config.apiKey ?? env.relayApiKey;
    this.defaultTimeout = config.timeout ?? 30000;
    this.defaultRetries = config.retries ?? 3;
    this.defaultRetryDelay = config.retryDelay ?? 1000;
    this.defaultHeaders = config.headers ?? {};
    this.cache = config.cache ?? new MemoryCache();
    this.enableDeduplication = config.enableDeduplication ?? true;
    this.enableCache = config.enableCache ?? true;
    this.defaultCacheTTL = config.defaultCacheTTL ?? 300000; // 5 minutes
  }

  // ============================================================================
  // Public HTTP Methods
  // ============================================================================

  public async get<T = unknown>(
    url: string,
    config?: RequestConfig,
  ): Promise<ApiResponse<T>> {
    return this.request<T>(url, { ...config, method: "GET" });
  }

  public async post<T = unknown>(
    url: string,
    data?: unknown,
    config?: RequestConfig,
  ): Promise<ApiResponse<T>> {
    return this.request<T>(url, {
      ...config,
      method: "POST",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  public async put<T = unknown>(
    url: string,
    data?: unknown,
    config?: RequestConfig,
  ): Promise<ApiResponse<T>> {
    return this.request<T>(url, {
      ...config,
      method: "PUT",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  public async patch<T = unknown>(
    url: string,
    data?: unknown,
    config?: RequestConfig,
  ): Promise<ApiResponse<T>> {
    return this.request<T>(url, {
      ...config,
      method: "PATCH",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  public async delete<T = unknown>(
    url: string,
    config?: RequestConfig,
  ): Promise<ApiResponse<T>> {
    return this.request<T>(url, { ...config, method: "DELETE" });
  }

  // ============================================================================
  // Core Request Method
  // ============================================================================

  public async request<T = unknown>(
    url: string,
    config: RequestConfig = {},
  ): Promise<ApiResponse<T>> {
    const method = (config.method as HttpMethod) ?? "GET";
    const fullURL = this.buildURL(url, config.params);
    const cacheKey = this.getCacheKey(method, fullURL, config.body!);

    // Check cache for GET requests
    if (
      method === "GET" &&
      this.enableCache &&
      config.cacheResponse !== false
    ) {
      const cached = this.cache.get<T>(cacheKey);
      if (cached) {
        return {
          data: cached.data,
          status: 200,
          headers: new Headers(),
          timestamp: cached.timestamp,
        };
      }
    }

    // Request deduplication for GET requests
    if (
      method === "GET" &&
      this.enableDeduplication &&
      config.dedupe !== false
    ) {
      const inflight = this.inflightRequests.get(cacheKey);
      if (inflight) {
        return inflight as Promise<ApiResponse<T>>;
      }
    }

    // Create the request promise
    const requestPromise = this.executeRequest<T>(fullURL, config);

    // Track in-flight request
    if (
      method === "GET" &&
      this.enableDeduplication &&
      config.dedupe !== false
    ) {
      this.inflightRequests.set(
        cacheKey,
        requestPromise as Promise<ApiResponse<unknown>>,
      );

      // Clean up after completion
      requestPromise.finally(() => {
        this.inflightRequests.delete(cacheKey);
      });
    }

    const response = await requestPromise;

    // Cache GET responses
    if (
      method === "GET" &&
      this.enableCache &&
      config.cacheResponse !== false
    ) {
      const ttl = config.cacheTTL ?? this.defaultCacheTTL;
      this.cache.set(cacheKey, response.data, ttl);
    }

    return response;
  }

  // ============================================================================
  // Request Execution with Retry Logic
  // ============================================================================

  private async executeRequest<T>(
    url: string,
    config: RequestConfig,
  ): Promise<ApiResponse<T>> {
    const retries = config.retries ?? this.defaultRetries;
    const retryDelay = config.retryDelay ?? this.defaultRetryDelay;
    const timeout = config.timeout ?? this.defaultTimeout;

    let lastError: ApiError | null = null;
    const metrics: RequestMetrics = {
      startTime: Date.now(),
      retries: 0,
      cached: false,
    };

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        // Apply request interceptors
        let modifiedConfig = await this.applyRequestInterceptors(config);

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        const headers = this.buildHeaders(modifiedConfig);
        const requestInit: RequestInit = {
          method: modifiedConfig.method ?? "GET",
          headers,
          body: modifiedConfig.body,
          signal: controller.signal,
          ...modifiedConfig,
        };

        let response: Response;
        try {
          response = await fetch(url, requestInit);
        } catch (fetchError) {
          clearTimeout(timeoutId);

          if (fetchError instanceof Error) {
            if (fetchError.name === "AbortError") {
              throw new AbortError("Request aborted");
            }
            throw new NetworkError(fetchError.message);
          }
          throw new NetworkError("Network request failed");
        }

        clearTimeout(timeoutId);

        // Validate status
        const validateStatus =
          config.validateStatus ?? ((status) => status >= 200 && status < 300);
        if (!validateStatus(response.status)) {
          const errorData = await this.parseErrorResponse(response);
          throw new ApiError(
            errorData.error.message ||
              `Request failed with status ${response.status}`,
            response.status,
            {
              code: errorData.error.code,
              details: errorData.error.details,
              response,
            },
          );
        }

        // Parse response
        const data = await this.parseResponse<T>(response);

        metrics.endTime = Date.now();
        metrics.duration = metrics.endTime - metrics.startTime;

        let apiResponse: ApiResponse<T> = {
          data,
          status: response.status,
          headers: response.headers,
          timestamp: Date.now(),
        };

        // Apply response interceptors
        apiResponse = await this.applyResponseInterceptors(apiResponse);

        return apiResponse;
      } catch (error) {
        lastError = this.normalizeError(error);
        metrics.retries = attempt;

        // Check if we should retry
        const shouldRetry =
          attempt < retries &&
          (config.retryCondition?.(lastError!) ??
            this.defaultRetryCondition(lastError));

        if (!shouldRetry) {
          throw await this.applyErrorInterceptors(lastError);
        }

        // Exponential backoff
        const delay = retryDelay * Math.pow(2, attempt);
        await this.sleep(delay);
      }
    }

    // Should never reach here, but TypeScript needs it
    throw lastError || new ApiError("Request failed", 500);
  }

  // ============================================================================
  // Interceptors
  // ============================================================================

  public addRequestInterceptor(interceptor: RequestInterceptor): () => void {
    this.requestInterceptors.push(interceptor);
    return () => {
      const index = this.requestInterceptors.indexOf(interceptor);
      if (index > -1) {
        this.requestInterceptors.splice(index, 1);
      }
    };
  }

  public addResponseInterceptor<T = unknown>(
    interceptor: ResponseInterceptor<T>,
  ): () => void {
    this.responseInterceptors.push(interceptor as ResponseInterceptor);
    return () => {
      const index = this.responseInterceptors.indexOf(
        interceptor as ResponseInterceptor,
      );
      if (index > -1) {
        this.responseInterceptors.splice(index, 1);
      }
    };
  }

  private async applyRequestInterceptors(
    config: RequestConfig,
  ): Promise<RequestConfig> {
    let modifiedConfig = config;

    for (const interceptor of this.requestInterceptors) {
      if (interceptor.onFulfilled) {
        try {
          modifiedConfig = await interceptor.onFulfilled(modifiedConfig);
        } catch (error) {
          if (interceptor.onRejected) {
            await interceptor.onRejected(error);
          }
          throw error;
        }
      }
    }

    return modifiedConfig;
  }

  private async applyResponseInterceptors<T>(
    response: ApiResponse<T>,
  ): Promise<ApiResponse<T>> {
    let modifiedResponse = response;

    for (const interceptor of this.responseInterceptors) {
      if (interceptor.onFulfilled) {
        try {
          modifiedResponse = (await interceptor.onFulfilled(
            modifiedResponse as ApiResponse<unknown>,
          )) as ApiResponse<T>;
        } catch (error) {
          if (interceptor.onRejected) {
            throw await interceptor.onRejected(this.normalizeError(error));
          }
          throw error;
        }
      }
    }

    return modifiedResponse;
  }

  private async applyErrorInterceptors(error: ApiError): Promise<ApiError> {
    let modifiedError = error;

    for (const interceptor of this.responseInterceptors) {
      if (interceptor.onRejected) {
        try {
          modifiedError = await interceptor.onRejected(modifiedError);
        } catch (err) {
          modifiedError = this.normalizeError(err);
        }
      }
    }

    return modifiedError;
  }

  // ============================================================================
  // Helper Methods
  // ============================================================================

  private buildURL(url: string, params?: QueryParams): string {
    const fullURL = url.startsWith("http") ? url : `${this.baseURL}${url}`;

    if (!params) return fullURL;

    const queryString = this.buildQueryString(params);
    return queryString ? `${fullURL}?${queryString}` : fullURL;
  }

  private buildQueryString(params: QueryParams): string {
    const entries = Object.entries(params)
      .filter(([, value]) => value !== null && value !== undefined)
      .flatMap(([key, value]) => {
        if (Array.isArray(value)) {
          return value.map((v) => [key, String(v)]);
        }
        return [[key, String(value)]];
      });

    return new URLSearchParams(entries).toString();
  }

  private buildHeaders(config: RequestConfig): Headers {
    const headers = new Headers(this.defaultHeaders);

    // Add API key
    headers.set("Authorization", `Bearer ${this.apiKey}`);

    // Add content type for requests with body
    if (config.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    // Merge custom headers
    if (config.headers) {
      const customHeaders = new Headers(config.headers);
      customHeaders.forEach((value, key) => {
        headers.set(key, value);
      });
    }

    return headers;
  }

  private async parseResponse<T>(response: Response): Promise<T> {
    const contentType = response.headers.get("content-type");

    if (contentType?.includes("application/json")) {
      return response.json();
    }

    if (contentType?.includes("text/")) {
      return response.text() as T;
    }

    if (
      contentType?.includes("application/octet-stream") ||
      contentType?.includes("application/pdf")
    ) {
      return response.blob() as T;
    }

    // Default to text
    return response.text() as T;
  }

  private async parseErrorResponse(response: Response): Promise<{
    error: {
      message: string;
      code?: string;
      details?: Record<string, unknown>;
    };
  }> {
    try {
      const data = await response.json();
      return {
        error: {
          message: data.message || data.error?.message || "Request failed",
          code: data.code || data.error?.code,
          details: data.details || data.error?.details,
        },
      };
    } catch {
      return {
        error: {
          message: `Request failed with status ${response.status}`,
        },
      };
    }
  }

  private normalizeError(error: unknown): ApiError {
    if (error instanceof ApiError) {
      return error;
    }

    if (error instanceof Error) {
      if (error.name === "AbortError") {
        return new AbortError(error.message);
      }
      if (error.name === "TimeoutError") {
        return new TimeoutError(error.message);
      }
      return new NetworkError(error.message);
    }

    return new ApiError("Unknown error occurred", 500);
  }

  private defaultRetryCondition(error: ApiError): boolean {
    // Retry on network errors, timeouts, and 5xx errors
    return error.isNetworkError() || error.isTimeout() || error.isServerError();
  }

  private getCacheKey(
    method: HttpMethod,
    url: string,
    body?: BodyInit,
  ): string {
    return `${method}:${url}:${body ? JSON.stringify(body) : ""}`;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // ============================================================================
  // Cache Management
  // ============================================================================

  public clearCache(): void {
    this.cache.clear();
  }

  public invalidateCache(pattern?: string): void {
    if (!pattern) {
      this.clearCache();
      return;
    }

    // For more sophisticated cache invalidation, implement pattern matching
    this.clearCache();
  }

  // ============================================================================
  // Cleanup
  // ============================================================================

  public destroy(): void {
    if (this.cache instanceof MemoryCache) {
      this.cache.destroy();
    }
    this.inflightRequests.clear();
    this.requestInterceptors = [];
    this.responseInterceptors = [];
  }
}
