/**
 * Workflows Service
 * UPDATED: Aligned with backend API responses
 *
 * Key fixes:
 * 1. Pagination access: response.data.pagination.page (not response.data.page.number)
 * 2. Single workflow response: unwrap from { workflow: ... }
 * 3. Type imports updated to match backend
 */

import type { ApiClient } from "@/lib/api/client";
import type { ApiResponse, RequestConfig } from "@/lib/api/types";
import { buildPaginationParams } from "@/lib/api/utils";
import type {
  WorkflowQueryParams,
  WorkflowListResponse,
  Workflow,
  WorkflowResponse,
  CreateWorkflowRequest,
  UpdateWorkflowRequest,
  ExecuteWorkflowRequest,
  WorkflowExecutionResponse,
  ValidateWorkflowRequest,
  ValidateWorkflowResponse,
  BulkWorkflowOperationResponse,
  BulkWorkflowOperationRequest,
} from "./types";

// ============================================================================
// Service Configuration
// ============================================================================

interface WorkflowsServiceConfig {
  apiClient: ApiClient;
  tenantId: string;
  baseEndpoint?: string;
  defaultPageSize?: number;
}

// ============================================================================
// Workflows Service Implementation
// ============================================================================

export class WorkflowsService {
  private client: ApiClient;
  private baseEndpoint: string;
  private tenantId: string;
  private defaultPageSize: number;

  constructor(config: WorkflowsServiceConfig) {
    this.client = config.apiClient;
    this.tenantId = config.tenantId;

    // Build tenant-scoped endpoint
    this.baseEndpoint =
      config.baseEndpoint ?? `/api/tenant/${this.tenantId}/workflows`;

    this.defaultPageSize = config.defaultPageSize ?? 20;

    // Validate tenant ID
    if (!this.tenantId) {
      throw new Error(
        "Tenant ID is required. Set VITE_TENANT_ID in your environment.",
      );
    }
  }

  // ============================================================================
  // Workflow CRUD Operations
  // ============================================================================

  /**
   * List workflows with filtering, sorting, and pagination
   */
  async listWorkflows(
    params: WorkflowQueryParams = {},
  ): Promise<ApiResponse<WorkflowListResponse>> {
    const queryParams = this.buildWorkflowQueryParams(params);

    return this.client.get<WorkflowListResponse>(this.baseEndpoint, {
      params: queryParams as Record<string, any>,
    });
  }

  /**
   * Get a workflow by ID
   * NOTE: Backend returns { workflow: ... }, we unwrap it
   */
  async getWorkflow(
    workflowId: string,
    config?: RequestConfig,
  ): Promise<ApiResponse<Workflow>> {
    const response = await this.client.get<WorkflowResponse>(
      `${this.baseEndpoint}/${workflowId}`,
      config,
    );

    // Unwrap the workflow from the response wrapper
    return {
      ...response,
      data: response.data.workflow,
    };
  }

  /**
   * Get a workflow by name
   * NOTE: Backend returns { workflow: ... }, we unwrap it
   */
  async getWorkflowByName(
    name: string,
    config?: RequestConfig,
  ): Promise<ApiResponse<Workflow>> {
    const response = await this.client.get<WorkflowResponse>(
      `${this.baseEndpoint}/name/${encodeURIComponent(name)}`,
      config,
    );

    // Unwrap the workflow from the response wrapper
    return {
      ...response,
      data: response.data.workflow,
    };
  }

  /**
   * Create a new workflow
   * NOTE: Backend returns { workflow: ... }, we unwrap it
   */
  async createWorkflow(
    data: Omit<CreateWorkflowRequest, "tenant_id">,
    config?: RequestConfig,
  ): Promise<ApiResponse<Workflow>> {
    const requestData: CreateWorkflowRequest = {
      ...data,
      tenant_id: this.tenantId,
    };

    const response = await this.client.post<WorkflowResponse>(
      this.baseEndpoint,
      requestData,
      config,
    );

    // Unwrap the workflow from the response wrapper
    return {
      ...response,
      data: response.data.workflow,
    };
  }

  /**
   * Update a workflow
   * NOTE: Backend returns { workflow: ... }, we unwrap it
   */
  async updateWorkflow(
    workflowId: string,
    data: UpdateWorkflowRequest,
    config?: RequestConfig,
  ): Promise<ApiResponse<Workflow>> {
    const response = await this.client.put<WorkflowResponse>(
      `${this.baseEndpoint}/${workflowId}`,
      data,
      config,
    );

    // Unwrap the workflow from the response wrapper
    return {
      ...response,
      data: response.data.workflow,
    };
  }

  /**
   * Delete a workflow
   */
  async deleteWorkflow(
    workflowId: string,
    config?: RequestConfig,
  ): Promise<ApiResponse<void>> {
    return this.client.delete<void>(
      `${this.baseEndpoint}/${workflowId}`,
      config,
    );
  }

  // ============================================================================
  // Workflow Status Operations
  // ============================================================================

  /**
   * Activate a workflow
   */
  async activateWorkflow(
    workflowId: string,
    config?: RequestConfig,
  ): Promise<ApiResponse<{ message: string }>> {
    return this.client.put<{ message: string }>(
      `${this.baseEndpoint}/${workflowId}/activate`,
      {},
      config,
    );
  }

  /**
   * Deactivate a workflow
   */
  async deactivateWorkflow(
    workflowId: string,
    config?: RequestConfig,
  ): Promise<ApiResponse<{ message: string }>> {
    return this.client.put<{ message: string }>(
      `${this.baseEndpoint}/${workflowId}/deactivate`,
      {},
      config,
    );
  }

  // ============================================================================
  // Workflow Execution
  // ============================================================================

  /**
   * Execute a workflow
   */
  async executeWorkflow(
    workflowId: string,
    data: Omit<ExecuteWorkflowRequest, "workflow_id"> = {},
    config?: RequestConfig,
  ): Promise<ApiResponse<WorkflowExecutionResponse>> {
    const requestData: ExecuteWorkflowRequest = {
      ...data,
      workflow_id: workflowId,
    };

    return this.client.post<WorkflowExecutionResponse>(
      `${this.baseEndpoint}/${workflowId}/execute`,
      requestData,
      config,
    );
  }

  // ============================================================================
  // Validation
  // ============================================================================

  /**
   * Validate a workflow configuration
   */
  async validateWorkflow(
    data: ValidateWorkflowRequest,
    config?: RequestConfig,
  ): Promise<ApiResponse<ValidateWorkflowResponse>> {
    return this.client.post<ValidateWorkflowResponse>(
      `${this.baseEndpoint}/validate`,
      data,
      config,
    );
  }

  // ============================================================================
  // Bulk Operations
  // ============================================================================

  /**
   * Bulk activate workflows
   */
  async bulkActivateWorkflows(
    workflowIds: string[],
    config?: RequestConfig,
  ): Promise<ApiResponse<BulkWorkflowOperationResponse>> {
    const requestData: BulkWorkflowOperationRequest = {
      tenant_id: this.tenantId,
      workflow_ids: workflowIds,
      operation: "activate",
    };

    return this.client.put<BulkWorkflowOperationResponse>(
      `${this.baseEndpoint}/bulk/activate`,
      requestData,
      config,
    );
  }

  /**
   * Bulk deactivate workflows
   */
  async bulkDeactivateWorkflows(
    workflowIds: string[],
    config?: RequestConfig,
  ): Promise<ApiResponse<BulkWorkflowOperationResponse>> {
    const requestData: BulkWorkflowOperationRequest = {
      tenant_id: this.tenantId,
      workflow_ids: workflowIds,
      operation: "deactivate",
    };

    return this.client.put<BulkWorkflowOperationResponse>(
      `${this.baseEndpoint}/bulk/deactivate`,
      requestData,
      config,
    );
  }

  // ============================================================================
  // Convenience Methods
  // ============================================================================

  /**
   * Get all workflows (auto-pagination)
   * FIXED: Uses correct pagination field path
   */
  async getAllWorkflows(
    params: Omit<WorkflowQueryParams, "page" | "page_size"> = {},
  ): Promise<Workflow[]> {
    const allWorkflows: Workflow[] = [];
    let page = 1;
    let hasMore = true;

    while (hasMore) {
      const response = await this.listWorkflows({
        ...params,
        page,
        page_size: this.defaultPageSize,
      });

      allWorkflows.push(...response.data.data);

      // FIXED: Use correct pagination path
      // Backend: response.data.pagination.page and response.data.pagination.pages
      hasMore = response.data.pagination.page < response.data.pagination.pages;
      page++;
    }

    return allWorkflows;
  }

  // ============================================================================
  // Helper Methods
  // ============================================================================

  private buildWorkflowQueryParams(params: WorkflowQueryParams) {
    const { page = 1, page_size = this.defaultPageSize, ...rest } = params;

    const queryParams = {
      ...buildPaginationParams(page, page_size),
    };

    // Add optional filters
    if (rest.is_active !== undefined) {
      queryParams.is_active = rest.is_active;
    }

    if (rest.search) {
      queryParams.search = rest.search;
    }

    return queryParams;
  }
}

// ============================================================================
// Singleton Instance
// ============================================================================

let serviceInstance: WorkflowsService | null = null;

/**
 * Destroy the service instance
 */
export function destroyWorkflowsService(): void {
  serviceInstance = null;
}

// ============================================================================
// Export for Direct Usage
// ============================================================================

export default WorkflowsService;
