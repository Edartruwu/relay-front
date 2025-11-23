/**
 * API Client Instance & Utilities
 * Provides a singleton instance and helper utilities
 */

import { ApiClient, type ApiClientConfig } from "./client";
import type { QueryParams, PaginatedResponse, PaginationMeta } from "./types";

// ============================================================================
// Singleton Instance
// ============================================================================

let apiClientInstance: ApiClient | null = null;

export function createApiClient(config?: ApiClientConfig): ApiClient {
  apiClientInstance = new ApiClient(config);
  return apiClientInstance;
}

export function getApiClient(): ApiClient {
  if (!apiClientInstance) {
    apiClientInstance = new ApiClient();
  }
  return apiClientInstance;
}

export function destroyApiClient(): void {
  if (apiClientInstance) {
    apiClientInstance.destroy();
    apiClientInstance = null;
  }
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Build query parameters for pagination (matches backend: page, page_size)
 */
export function buildPaginationParams(
  page: number,
  pageSize: number,
): QueryParams {
  return {
    page,
    page_size: pageSize,
  };
}

/**
 * Extract pagination metadata from response
 */
export function extractPaginationMeta<T>(
  response: PaginatedResponse<T>,
): PaginationMeta {
  return response.pagination;
}

/**
 * Check if there are more pages available
 */
export function hasMorePages<T>(response: PaginatedResponse<T>): boolean {
  return response.pagination.page < response.pagination.pages;
}

/**
 * Calculate offset from page and page_size
 */
export function getOffset(page: number, pageSize: number): number {
  return (page - 1) * pageSize;
}

/**
 * Merge query parameters
 */
export function mergeQueryParams(
  ...params: Array<QueryParams | undefined>
): QueryParams {
  return params
    .filter((p): p is QueryParams => p !== undefined && p !== null)
    .reduce<QueryParams>((acc, curr) => {
      return { ...acc, ...curr };
    }, {} as QueryParams);
}

/**
 * Build URL-safe query string
 */
export function buildQueryString(params: QueryParams): string {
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

/**
 * Safe JSON parse with fallback
 */
export function safeJsonParse<T>(json: string, fallback: T): T {
  try {
    return JSON.parse(json) as T;
  } catch {
    return fallback;
  }
}

/**
 * Create abort controller with timeout
 */
export function createAbortController(timeout?: number): AbortController {
  const controller = new AbortController();

  if (timeout) {
    setTimeout(() => controller.abort(), timeout);
  }

  return controller;
}

/**
 * Retry utility function
 */
export async function retry<T>(
  fn: () => Promise<T>,
  options: {
    retries?: number;
    delay?: number;
    backoff?: boolean;
    onRetry?: (error: Error, attempt: number) => void;
  } = {},
): Promise<T> {
  const { retries = 3, delay = 1000, backoff = true, onRetry } = options;

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error("Unknown error");

      if (attempt < retries) {
        onRetry?.(lastError, attempt + 1);

        const waitTime = backoff ? delay * Math.pow(2, attempt) : delay;
        await new Promise((resolve) => setTimeout(resolve, waitTime));
      }
    }
  }

  throw lastError;
}

/**
 * Debounce function for API calls
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
): (...args: Parameters<T>) => Promise<ReturnType<T>> {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  let resolveList: Array<(value: ReturnType<T>) => void> = [];
  let rejectList: Array<(reason: any) => void> = [];

  return function (...args: Parameters<T>): Promise<ReturnType<T>> {
    return new Promise((resolve, reject) => {
      if (timeout) {
        clearTimeout(timeout);
      }

      resolveList.push(resolve);
      rejectList.push(reject);

      timeout = setTimeout(async () => {
        const currentResolveList = resolveList;
        const currentRejectList = rejectList;
        resolveList = [];
        rejectList = [];

        try {
          const result = await func(...args);
          currentResolveList.forEach((res) => res(result));
        } catch (error) {
          currentRejectList.forEach((rej) => rej(error));
        }
      }, wait);
    });
  };
}

/**
 * Throttle function for API calls
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number,
): (...args: Parameters<T>) => ReturnType<T> | undefined {
  let inThrottle: boolean = false;
  let lastResult: ReturnType<T> | undefined;

  return function (...args: Parameters<T>): ReturnType<T> | undefined {
    if (!inThrottle) {
      inThrottle = true;
      lastResult = func(...args);

      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }

    return lastResult;
  };
}

/**
 * Batch requests utility
 */
export async function batchRequests<T>(
  requests: Array<() => Promise<T>>,
  options: {
    batchSize?: number;
    delayBetweenBatches?: number;
    onBatchComplete?: (results: T[], batchIndex: number) => void;
  } = {},
): Promise<T[]> {
  const { batchSize = 5, delayBetweenBatches = 0, onBatchComplete } = options;

  const results: T[] = [];
  const batches: Array<Array<() => Promise<T>>> = [];

  // Split requests into batches
  for (let i = 0; i < requests.length; i += batchSize) {
    batches.push(requests.slice(i, i + batchSize));
  }

  // Execute batches
  for (let i = 0; i < batches.length; i++) {
    const batch = batches[i];
    const batchResults = await Promise.all(batch.map((request) => request()));
    results.push(...batchResults);

    onBatchComplete?.(batchResults, i);

    // Delay between batches (except for the last one)
    if (delayBetweenBatches > 0 && i < batches.length - 1) {
      await new Promise((resolve) => setTimeout(resolve, delayBetweenBatches));
    }
  }

  return results;
}

/**
 * Parallel requests with concurrency limit
 */
export async function parallelRequests<T>(
  requests: Array<() => Promise<T>>,
  concurrency: number = 5,
): Promise<T[]> {
  const results: T[] = [];
  const executing: Promise<void>[] = [];

  for (const request of requests) {
    const promise = (async () => {
      const result = await request();
      results.push(result);
    })();

    executing.push(promise);

    if (executing.length >= concurrency) {
      await Promise.race(executing);
      executing.splice(
        executing.findIndex((p) => p === promise),
        1,
      );
    }
  }

  await Promise.all(executing);
  return results;
}

/**
 * Format file size for uploads/downloads
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${Math.round((bytes / Math.pow(k, i)) * 100) / 100} ${sizes[i]}`;
}

/**
 * Calculate request timeout based on file size
 */
export function calculateTimeout(
  fileSize: number,
  baseTimeout: number = 30000,
): number {
  // Add 1 second per MB
  const additionalTime = Math.ceil(fileSize / (1024 * 1024)) * 1000;
  return baseTimeout + additionalTime;
}
