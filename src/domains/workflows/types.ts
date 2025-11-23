/**
 * Workflows API Types
 * UPDATED: Aligned with backend engine.go and dto.go structures
 */

import type { PaginationParams, PaginatedResponse } from "@/lib/api/types";

// ============================================================================
// Enums & Constants (UPDATED to match backend uppercase values)
// ============================================================================

/**
 * Backend TriggerType values from engine.go:
 * - WEBHOOK, SCHEDULE, MANUAL, CHANNEL_WEBHOOK, TOOL_CALL
 */
export enum TriggerType {
  WEBHOOK = "WEBHOOK",
  SCHEDULE = "SCHEDULE",
  MANUAL = "MANUAL",
  CHANNEL_WEBHOOK = "CHANNEL_WEBHOOK",
  TOOL_CALL = "TOOL_CALL",
}

/**
 * Backend NodeType values from engine.go
 * Note: The backend calls these "nodes", not "steps"
 */
export enum NodeType {
  CONDITION = "CONDITION",
  ACTION = "ACTION",
  FILTER = "FILTER",
  DELAY = "DELAY",
  SWITCH = "SWITCH",
  TRANSFORM = "TRANSFORM",
  HTTP = "HTTP",
  LOOP = "LOOP",
  VALIDATE = "VALIDATE",
  AI_AGENT = "AI_AGENT",
  SEND_MESSAGE = "SEND_MESSAGE",
  BUFFER = "BUFFER",
  ERROR_HANDLER = "ERROR_HANDLER",
  MERGE = "MERGE",
  SUB_WORKFLOW = "SUB_WORKFLOW",
  SET_CONTEXT = "SET_CONTEXT",
  AGENT_GET_MESSAGES = "AGENT_GET_MESSAGES",
  AGENT_ADD_MESSAGE = "AGENT_ADD_MESSAGE",
  AGENT_UPDATE_SESSION_CONTEXT = "AGENT_UPDATE_SESSION_CONTEXT",
  AGENT_DELETE_MESSAGES = "AGENT_DELETE_MESSAGES",
  AGENT_CLEAR_MEMORY = "AGENT_CLEAR_MEMORY",
  AGENT_MESSAGE_STATS = "AGENT_MESSAGE_STATS",
  AGENT_CLEANUP_SESSIONS = "AGENT_CLEANUP_SESSIONS",
  SQL = "SQL",
  CLOUD_STORAGE = "CLOUD_STORAGE",
  FILE_STORAGE = "FILE_STORAGE",
  HTTP_RESPONSE = "HTTP_RESPONSE",
  EMAIL = "EMAIL",
  NANO_BANANA = "NANO_BANANA",
  WEBHOOK_WAIT = "WEBHOOK_WAIT",
  VIDEO_GENERATION = "VIDEO_GENERATION",
  AGENT_CREATE_SESSION = "AGENT_CREATE_SESSION",
  SPEECH_TO_TEXT = "SPEECH_TO_TEXT",
  TEXT_TO_SPEECH = "TEXT_TO_SPEECH",
  HUBSPOT = "HUBSPOT",
}

// ============================================================================
// Workflow Trigger (matches engine.WorkflowTrigger)
// ============================================================================

/**
 * Matches engine.WorkflowTrigger from backend:
 * type WorkflowTrigger struct {
 *   Type    TriggerType    `json:"type"`
 *   Config  map[string]any `json:"config,omitempty"`
 *   Filters map[string]any `json:"filters,omitempty"`
 * }
 */
export interface WorkflowTrigger {
  type: TriggerType;
  config?: Record<string, unknown>;
  filters?: Record<string, unknown>;
}

// ============================================================================
// Workflow Node (matches engine.WorkflowNode)
// ============================================================================

/**
 * Matches engine.WorkflowNode from backend:
 * type WorkflowNode struct {
 *   ID        string         `json:"id"`
 *   Name      string         `json:"name"`
 *   Alias     string         `json:"alias,omitempty"`
 *   Type      NodeType       `json:"type"`
 *   Config    map[string]any `json:"config"`
 *   OnSuccess []string       `json:"on_success,omitempty"`
 *   OnFailure []string       `json:"on_failure,omitempty"`
 *   Timeout   *int           `json:"timeout,omitempty"`
 * }
 */
export interface WorkflowNode {
  id: string;
  name: string;
  alias?: string;
  type: NodeType;
  config: Record<string, unknown>;
  on_success?: string[];
  on_failure?: string[];
  timeout?: number;
}

// ============================================================================
// Workflow Entity (matches engine.Workflow)
// ============================================================================

/**
 * Matches engine.Workflow from backend:
 * type Workflow struct {
 *   ID          kernel.WorkflowID `json:"id"`
 *   TenantID    kernel.TenantID   `json:"tenant_id"`
 *   Name        string            `json:"name"`
 *   Description string            `json:"description"`
 *   Trigger     WorkflowTrigger   `json:"trigger"`
 *   Nodes       []WorkflowNode    `json:"nodes"`
 *   IsActive    bool              `json:"is_active"`
 *   CreatedAt   time.Time         `json:"created_at"`
 *   UpdatedAt   time.Time         `json:"updated_at"`
 * }
 */
export interface Workflow {
  id: string;
  tenant_id: string;
  name: string;
  description: string;
  trigger: WorkflowTrigger;
  nodes: WorkflowNode[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// Workflow Request/Response DTOs (matches engine dto.go)
// ============================================================================

/**
 * Backend returns single workflow wrapped in { workflow: ... }
 * Matches engine.WorkflowResponse
 */
export interface WorkflowResponse {
  workflow: Workflow;
}

/**
 * Matches engine.CreateWorkflowRequest
 */
export interface CreateWorkflowRequest {
  tenant_id: string;
  name: string;
  description?: string;
  trigger: WorkflowTrigger;
  nodes: WorkflowNode[];
}

/**
 * Matches engine.UpdateWorkflowRequest
 * All fields are optional pointers in Go
 */
export interface UpdateWorkflowRequest {
  name?: string;
  description?: string;
  trigger?: WorkflowTrigger;
  nodes?: WorkflowNode[];
  is_active?: boolean;
}

// ============================================================================
// Execution Types (matches engine.go)
// ============================================================================

/**
 * Matches engine.NodeResult
 */
export interface NodeResult {
  node_id: string;
  node_name: string;
  success: boolean;
  output?: Record<string, unknown>;
  context_updates?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  error?: string;
  duration_ms: number;
  timestamp: string;
}

/**
 * Matches engine.WorkflowExecutionResponse
 */
export interface WorkflowExecutionResponse {
  workflow_id: string;
  success: boolean;
  output?: Record<string, unknown>;
  error?: string;
  executed_nodes?: NodeResult[];
}

/**
 * Matches engine.ExecuteWorkflowRequest
 */
export interface ExecuteWorkflowRequest {
  workflow_id: string;
  trigger_data?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

// ============================================================================
// Validation Types (matches engine dto.go)
// ============================================================================

/**
 * Matches engine.ValidateWorkflowRequest
 */
export interface ValidateWorkflowRequest {
  trigger: WorkflowTrigger;
  nodes: WorkflowNode[];
}

/**
 * Matches engine.ValidateWorkflowResponse
 */
export interface ValidateWorkflowResponse {
  is_valid: boolean;
  errors?: string[];
  warnings?: string[];
}

// ============================================================================
// Bulk Operation Types (matches engine dto.go)
// ============================================================================

/**
 * Matches engine.BulkWorkflowOperationRequest
 */
export interface BulkWorkflowOperationRequest {
  tenant_id: string;
  workflow_ids: string[];
  operation: "activate" | "deactivate" | "delete";
}

/**
 * Matches engine.BulkWorkflowOperationResponse
 */
export interface BulkWorkflowOperationResponse {
  successful: string[];
  failed: Record<string, string>;
  total: number;
}

// ============================================================================
// Query & Filter Types
// ============================================================================

export interface WorkflowFilters {
  is_active?: boolean;
  search?: string;
}

export interface WorkflowQueryParams extends PaginationParams {
  is_active?: boolean;
  search?: string;
}

// ============================================================================
// API Response Types
// ============================================================================

export type WorkflowListResponse = PaginatedResponse<Workflow>;
