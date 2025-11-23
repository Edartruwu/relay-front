/**
 * Workflow Node Configuration Types
 *
 * This file contains typed configurations for each WorkflowNode type,
 * derived from the backend node_schema.go definitions.
 *
 * Each node type has a strongly-typed config interface that matches
 * the backend schema fields.
 */

import { NodeType } from "./types";

// ============================================================================
// Field Type Definitions (from backend FieldType)
// ============================================================================

export type FieldType =
  | "string"
  | "number"
  | "boolean"
  | "select"
  | "textarea"
  | "json"
  | "url"
  | "email"
  | "phone"
  | "array"
  | "key_value"
  | "credential";

// ============================================================================
// Node Categories
// ============================================================================

export type NodeCategory =
  | "AI"
  | "Integration"
  | "Communication"
  | "Data"
  | "Logic"
  | "Control"
  | "Utility"
  | "Agent"
  | "Database"
  | "Storage"
  | "File Storage";

// ============================================================================
// AI_AGENT Node Config
// ============================================================================

export type AIProvider = "openai" | "anthropic" | "google";
export type AIModel =
  | "gpt-4"
  | "gpt-4-turbo"
  | "gpt-3.5-turbo"
  | "claude-3-opus"
  | "claude-3-sonnet"
  | string;

export interface AIAgentNodeConfig {
  /** AI provider (openai, anthropic, google) */
  provider: AIProvider;
  /** Credential ID for API authentication */
  credential_id?: string;
  /** AI model to use */
  model: AIModel;
  /** System prompt instructions */
  system_prompt: string;
  /** User prompt (supports {{variables}}) */
  prompt?: string;
  /** Temperature (0-2) */
  temperature?: number;
  /** Maximum response tokens */
  max_tokens?: number;
  /** Enable conversation memory */
  use_memory?: boolean;
  /** Max auto-iterations for agent */
  max_auto_iterations?: number;
}

// ============================================================================
// HTTP Node Config
// ============================================================================

export type HTTPMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface HTTPNodeConfig {
  /** HTTP method */
  method: HTTPMethod;
  /** Request URL */
  url: string;
  /** Credential ID for authentication */
  credential_id?: string;
  /** Request headers */
  headers?: Record<string, string>;
  /** Request body (JSON) */
  body?: Record<string, unknown> | string;
  /** Timeout in seconds */
  timeout?: number;
  /** Auto-retry on failure */
  retry_on_failure?: boolean;
  /** Max retry attempts */
  max_retries?: number;
}

// ============================================================================
// SEND_MESSAGE Node Config
// ============================================================================

export type MessageType = "text" | "image" | "document" | "audio" | "video";

export interface MessageAttachment {
  type: MessageType;
  url: string;
}

export interface SendMessageNodeConfig {
  /** Channel ID to send through */
  channel_id: string;
  /** Recipient phone/user ID */
  recipient_id: string;
  /** Message text content */
  text: string;
  /** Type of message */
  message_type?: MessageType;
  /** Media attachments */
  attachments?: MessageAttachment[];
}

// ============================================================================
// TRANSFORM Node Config
// ============================================================================

export interface TransformNodeConfig {
  /** Field mappings (target: source) */
  mappings: Record<string, string>;
}

// ============================================================================
// CONDITION Node Config
// ============================================================================

export type ConditionType = "equals" | "contains" | "exists" | "regex";

export interface ConditionNodeConfig {
  /** Type of condition */
  condition_type: ConditionType;
  /** Field path to check */
  field: string;
  /** Expected value */
  value?: string;
  /** Case insensitive comparison */
  case_insensitive?: boolean;
}

// ============================================================================
// SWITCH Node Config
// ============================================================================

export interface SwitchNodeConfig {
  /** Field path to evaluate */
  field: string;
  /** Case value -> node ID mapping */
  cases: Record<string, string>;
}

// ============================================================================
// LOOP Node Config
// ============================================================================

export interface LoopNodeConfig {
  /** Array/collection path to iterate */
  iterate_over: string;
  /** Variable name for current item */
  item_var?: string;
  /** Variable name for current index */
  index_var?: string;
  /** Node ID to execute for each item */
  body_node: string;
  /** Maximum iterations */
  max_iterations?: number;
}

// ============================================================================
// VALIDATE Node Config
// ============================================================================

export interface ValidateNodeConfig {
  /** Validation rules (field: rules) */
  schema: Record<string, string>;
  /** Stop workflow on validation error */
  fail_on_error?: boolean;
}

// ============================================================================
// DELAY Node Config
// ============================================================================

export interface DelayNodeConfig {
  /** Duration string (e.g., "5s", "10m", "1h") */
  duration?: string;
  /** Duration in milliseconds */
  duration_ms?: number;
  /** Duration in seconds */
  duration_seconds?: number;
}

// ============================================================================
// ACTION Node Config
// ============================================================================

export type ActionType = "console_log" | "set_context";

export interface ActionNodeConfig {
  /** Type of action */
  action_type: ActionType;
  /** Message to log (for console_log) */
  message?: string;
  /** Context data (for set_context) */
  context?: Record<string, unknown>;
  /** Print input data */
  print_input?: boolean;
}

// ============================================================================
// BUFFER Node Config
// ============================================================================

export type BufferStrategy = "count" | "time" | "count_or_time" | "manual";
export type BufferOutputFormat = "array" | "concatenated" | "structured";
export type BufferAction = "add" | "flush" | "peek" | "clear";

export interface BufferNodeConfig {
  /** Unique buffer key */
  buffer_key: string;
  /** Buffer strategy */
  buffer_strategy: BufferStrategy;
  /** Max messages before flush */
  max_messages?: number;
  /** Time window in seconds */
  time_window_seconds?: number;
  /** Output format */
  output_format?: BufferOutputFormat;
  /** Message separator (for concatenated) */
  separator?: string;
  /** Clear after flush */
  clear_after_flush?: boolean;
  /** Include metadata */
  include_metadata?: boolean;
  /** Buffer action */
  action?: BufferAction;
}

// ============================================================================
// FILTER Node Config
// ============================================================================

export type FilterOutputMode = "matching" | "non_matching" | "both" | "count";

export interface FilterNodeConfig {
  /** Array path to filter */
  items: string;
  /** CEL filter condition */
  condition: string;
  /** Item variable name */
  item_var?: string;
  /** Index variable name */
  index_var?: string;
  /** Output mode */
  output_mode?: FilterOutputMode;
  /** Result limit */
  limit?: number;
  /** Fail on condition error */
  fail_on_error?: boolean;
}

// ============================================================================
// ERROR_HANDLER Node Config
// ============================================================================

export type ErrorCatchFrom = "previous" | "all";

export interface ErrorHandlerNodeConfig {
  /** Which node's errors to catch */
  catch_from?: ErrorCatchFrom;
  /** Enable retry */
  enable_retry?: boolean;
  /** Max retries */
  max_retries?: number;
  /** Retry delay in ms */
  retry_delay_ms?: number;
  /** Exponential backoff */
  retry_backoff?: boolean;
  /** HTTP codes to retry on */
  retry_only_on_codes?: string;
  /** Continue on error */
  continue_on_error?: boolean;
  /** Transform error to success */
  transform_error?: boolean;
  /** Default/fallback output */
  default_output?: Record<string, unknown>;
  /** Log error */
  log_error?: boolean;
  /** Store error in output */
  store_error?: boolean;
  /** Error field mapping */
  error_mapping?: Record<string, string>;
  /** Custom error message */
  custom_message?: string;
  /** Handle only if condition */
  handle_only_if?: string;
  /** Error types to ignore */
  ignore_error_types?: string;
}

// ============================================================================
// MERGE Node Config
// ============================================================================

export type MergeMode = "combine" | "wait_all" | "first" | "race";
export type MergeStrategy = "shallow" | "deep" | "array" | "custom";
export type ConflictStrategy = "first" | "last" | "priority" | "merge";
export type ArrayStrategy = "concat" | "unique" | "intersect" | "first";
export type MergeOutputFormat = "merged" | "separate" | "both";

export interface MergeNodeConfig {
  /** Source node IDs */
  sources: string[];
  /** Merge mode */
  merge_mode?: MergeMode;
  /** Merge strategy */
  merge_strategy?: MergeStrategy;
  /** Conflict resolution */
  conflict_strategy?: ConflictStrategy;
  /** Source priority order */
  priority?: string[];
  /** Array handling */
  array_strategy?: ArrayStrategy;
  /** Flatten nested arrays */
  flatten_arrays?: boolean;
  /** Require all sources */
  require_all?: boolean;
  /** Minimum sources required */
  min_sources?: number;
  /** Timeout in seconds */
  timeout_seconds?: number;
  /** Fields to include */
  include_fields?: string[];
  /** Fields to exclude */
  exclude_fields?: string[];
  /** Field mapping */
  field_mapping?: Record<string, string>;
  /** Keep source info */
  keep_source_info?: boolean;
  /** Output format */
  output_format?: MergeOutputFormat;
  /** Include statistics */
  include_stats?: boolean;
}

// ============================================================================
// SUB_WORKFLOW Node Config
// ============================================================================

export type SubWorkflowErrorHandling = "fail" | "continue" | "return_error";

export interface SubWorkflowNodeConfig {
  /** Workflow ID to execute */
  workflow_id?: string;
  /** Workflow name to execute */
  workflow_name?: string;
  /** Input mapping */
  input_mapping: Record<string, string>;
  /** Output mapping */
  output_mapping?: Record<string, string>;
  /** Wait for completion */
  wait_for_completion?: boolean;
  /** Pass trigger data */
  pass_trigger_data?: boolean;
  /** Isolate context */
  isolate_context?: boolean;
  /** Timeout in seconds */
  timeout_seconds?: number;
  /** Error handling */
  on_subworkflow_error?: SubWorkflowErrorHandling;
}

// ============================================================================
// SET_CONTEXT Node Config
// ============================================================================

export type ContextMergeStrategy = "merge" | "replace" | "append";

export interface SetContextNodeConfig {
  /** Context variables */
  variables: Record<string, string>;
  /** Merge strategy */
  merge_strategy?: ContextMergeStrategy;
}

// ============================================================================
// Agent Message Nodes Configs
// ============================================================================

export type MessageRole = "user" | "assistant" | "system" | "tool";
export type AgentMessageOutputFormat = "full" | "summary" | "text_only";

export interface AgentGetMessagesNodeConfig {
  /** Session ID */
  session_id: string;
  /** Tenant ID */
  tenant_id?: string;
  /** Filter by role */
  role?: MessageRole;
  /** Message limit */
  limit?: number;
  /** Search content */
  search_content?: string;
  /** Filter by model */
  model_used?: string;
  /** Has tool calls */
  has_tool_calls?: boolean;
  /** Output format */
  output_format?: AgentMessageOutputFormat;
}

export interface AgentAddMessageNodeConfig {
  /** Tenant ID */
  tenant_id?: string;
  /** Session ID */
  session_id: string;
  /** Message role */
  role: MessageRole;
  /** Message content */
  content: string;
  /** Optional name */
  name?: string;
  /** Message type */
  message_type?: MessageType;
  /** Metadata */
  metadata?: Record<string, unknown>;
}

export interface AgentUpdateSessionContextNodeConfig {
  /** Session ID */
  session_id: string;
  /** Context updates (key-value) */
  context_updates: Record<string, string>;
  /** Merge with existing */
  merge?: boolean;
}

export interface AgentDeleteMessagesNodeConfig {
  /** Session ID */
  session_id: string;
  /** Keep system prompt */
  keep_system_prompt?: boolean;
}

export interface AgentClearMemoryNodeConfig {
  /** Session ID */
  session_id: string;
}

export interface AgentMessageStatsNodeConfig {
  /** Session ID */
  session_id: string;
  /** Date from (ISO 8601) */
  date_from?: string;
  /** Date to (ISO 8601) */
  date_to?: string;
}

export interface ContextFilter {
  key: string;
  operator: "eq" | "neq" | "gt" | "gte" | "lt" | "lte" | "contains";
  value: unknown;
}

export interface AgentCleanupSessionsNodeConfig {
  /** Tenant ID */
  tenant_id?: string;
  /** Inactive minutes */
  inactive_minutes?: number;
  /** Inactive seconds */
  inactive_seconds?: number;
  /** Channel ID filter */
  channel_id?: string;
  /** Context filters */
  context_filters?: ContextFilter[];
  /** Keep system prompt */
  keep_system_prompt?: boolean;
}

// ============================================================================
// SQL Node Config
// ============================================================================

export type DatabaseEngine =
  | "postgres"
  | "mysql"
  | "mariadb"
  | "sqlserver"
  | "sqlite";
export type SQLQueryType = "select" | "insert" | "update" | "delete" | "raw";
export type SQLOutputFormat = "array" | "first" | "count" | "values";

export interface SQLNodeConfig {
  /** Database engine */
  database_engine: DatabaseEngine;
  /** Credential ID */
  credential_id: string;
  /** Query type */
  query_type: SQLQueryType;
  /** SQL query */
  query: string;
  /** Query parameters */
  parameters?: Record<string, string>;
  /** Output format */
  output_format?: SQLOutputFormat;
  /** Timeout in seconds */
  timeout?: number;
  /** Max rows */
  max_rows?: number;
  /** Fail on empty result */
  fail_on_empty?: boolean;
  /** Use transaction */
  use_transaction?: boolean;
  /** Return last insert ID */
  return_last_insert_id?: boolean;
}

// ============================================================================
// CLOUD_STORAGE Node Config
// ============================================================================

export type CloudStorageProvider = "gcs" | "s3" | "azure";
export type CloudStorageOperation =
  | "upload"
  | "download"
  | "list"
  | "delete"
  | "get_metadata"
  | "generate_signed_url"
  | "copy"
  | "move";

export interface CloudStorageNodeConfig {
  /** Storage provider */
  provider: CloudStorageProvider;
  /** Credential ID */
  credential_id: string;
  /** Operation */
  operation: CloudStorageOperation;
  /** Bucket/container name */
  bucket_name: string;
  /** File path in storage */
  file_path?: string;
  /** Source file URL (for upload) */
  local_file_url?: string;
  /** Base64 file content (for upload) */
  file_content_base64?: string;
  /** Content type */
  content_type?: string;
  /** Prefix/folder (for list) */
  prefix?: string;
  /** Max results (for list) */
  max_results?: number;
  /** Signed URL expiry in minutes */
  signed_url_expiry_minutes?: number;
  /** Destination path (for copy/move) */
  destination_path?: string;
  /** Make file public */
  make_public?: boolean;
  /** Custom metadata */
  metadata?: Record<string, string>;
}

// ============================================================================
// FILE_STORAGE Node Config (SharePoint/Google Drive)
// ============================================================================

export type FileStorageProvider = "sharepoint" | "google_drive";
export type FileStorageOperation =
  | "upload"
  | "download"
  | "list"
  | "delete"
  | "get_metadata"
  | "generate_link"
  | "copy"
  | "move"
  | "create_folder"
  | "search";
export type GoogleDriveType = "my_drive" | "shared_drive";
export type LinkPermission = "read" | "write" | "comment";
export type LinkType = "view" | "edit" | "embed";
export type FileOutputFormat = "metadata_only" | "base64" | "url";

export interface FileStorageNodeConfig {
  /** Provider */
  provider: FileStorageProvider;
  /** Credential ID */
  credential_id: string;
  /** Operation */
  operation: FileStorageOperation;

  // SharePoint specific
  /** SharePoint site ID */
  site_id?: string;
  /** Drive ID */
  drive_id?: string;
  /** Library name */
  library_name?: string;

  // Google Drive specific
  /** Parent folder ID */
  parent_folder_id?: string;
  /** Drive type */
  drive_type?: GoogleDriveType;
  /** Shared drive ID */
  shared_drive_id?: string;

  // File identification
  /** File path */
  file_path?: string;
  /** File ID */
  file_id?: string;
  /** File name (for upload) */
  file_name?: string;

  // Upload specific
  /** Base64 file content */
  file_content_base64?: string;
  /** Source file URL */
  local_file_url?: string;
  /** Content type */
  content_type?: string;
  /** Upload folder path */
  folder_path?: string;

  // Copy/Move
  /** Destination path */
  destination_path?: string;

  // List/Search
  /** Prefix/folder filter */
  prefix?: string;
  /** Max results */
  max_results?: number;
  /** Search query */
  query?: string;

  // Folder creation
  /** Folder name */
  folder_name?: string;

  // Link generation
  /** Link permission */
  link_permission?: LinkPermission;
  /** Link type */
  link_type?: LinkType;
  /** Link expiry in hours */
  link_expiry_hours?: number;

  // Output
  /** Output format */
  output_format?: FileOutputFormat;
  /** Include file content */
  include_content?: boolean;

  // Metadata
  /** Custom metadata */
  metadata?: Record<string, unknown>;
}

// ============================================================================
// HTTP_RESPONSE Node Config
// ============================================================================

export type ResponseFormat = "json" | "text" | "xml";

export interface HTTPResponseNodeConfig {
  /** HTTP status code */
  status_code?: number;
  /** Response body */
  body: Record<string, unknown> | string;
  /** Response headers */
  headers?: Record<string, string>;
  /** Response format */
  format?: ResponseFormat;
}

// ============================================================================
// EMAIL Node Config
// ============================================================================

export interface EmailNodeConfig {
  /** Credential ID for SMTP/email service */
  credential_id: string;
  /** Recipient email addresses */
  to: string[];
  /** CC recipients */
  cc?: string[];
  /** BCC recipients */
  bcc?: string[];
  /** Email subject */
  subject: string;
  /** Email body (HTML or plain text) */
  body: string;
  /** Is HTML email */
  is_html?: boolean;
  /** Attachments */
  attachments?: Array<{
    filename: string;
    content_base64?: string;
    url?: string;
  }>;
}

// ============================================================================
// WEBHOOK_WAIT Node Config
// ============================================================================

export interface WebhookWaitDataMapping {
  source: string;
  target: string;
}

export interface WebhookWaitNodeConfig {
  /** Timeout in seconds */
  timeout_seconds?: number;
  /** Data mapping from webhook payload to context */
  data_mapping?: WebhookWaitDataMapping[];
  /** Authentication type */
  auth_type?: "none" | "api_key" | "bearer" | "hmac";
  /** Expected secret (for HMAC) */
  secret?: string;
}

// ============================================================================
// VIDEO_GENERATION Node Config
// ============================================================================

export interface VideoGenerationNodeConfig {
  /** Video generation provider */
  provider: string;
  /** Credential ID */
  credential_id: string;
  /** Prompt for video generation */
  prompt: string;
  /** Video duration in seconds */
  duration?: number;
  /** Output format */
  output_format?: string;
  /** Additional provider-specific config */
  options?: Record<string, unknown>;
}

// ============================================================================
// SPEECH_TO_TEXT Node Config
// ============================================================================

export interface SpeechToTextNodeConfig {
  /** STT provider */
  provider: string;
  /** Credential ID */
  credential_id: string;
  /** Audio URL or base64 */
  audio_url?: string;
  audio_base64?: string;
  /** Language code */
  language?: string;
  /** Model to use */
  model?: string;
}

// ============================================================================
// TEXT_TO_SPEECH Node Config
// ============================================================================

export interface TextToSpeechNodeConfig {
  /** TTS provider */
  provider: string;
  /** Credential ID */
  credential_id: string;
  /** Text to synthesize */
  text: string;
  /** Voice ID/name */
  voice?: string;
  /** Language code */
  language?: string;
  /** Output format */
  output_format?: string;
}

// ============================================================================
// HUBSPOT Node Config
// ============================================================================

export type HubSpotOperation =
  | "get_contact"
  | "create_contact"
  | "update_contact"
  | "search_contacts"
  | "get_deal"
  | "create_deal"
  | "update_deal"
  | "search_deals"
  | "get_company"
  | "create_company"
  | "update_company"
  | "search_companies";

export interface HubSpotNodeConfig {
  /** Credential ID for HubSpot API */
  credential_id: string;
  /** Operation to perform */
  operation: HubSpotOperation;
  /** Object ID (for get/update) */
  object_id?: string;
  /** Properties to set/update */
  properties?: Record<string, unknown>;
  /** Search query/filters */
  search_query?: string;
  filters?: Array<{
    propertyName: string;
    operator: string;
    value: string;
  }>;
}

// ============================================================================
// NANO_BANANA Node Config (Serverless Functions)
// ============================================================================

export interface NanoBananaNodeConfig {
  /** Function/endpoint URL */
  endpoint_url: string;
  /** Credential ID */
  credential_id?: string;
  /** Input data */
  input: Record<string, unknown>;
  /** Timeout */
  timeout?: number;
}

// ============================================================================
// Union Type for All Node Configs
// ============================================================================

export type NodeConfig =
  | AIAgentNodeConfig
  | HTTPNodeConfig
  | SendMessageNodeConfig
  | TransformNodeConfig
  | ConditionNodeConfig
  | SwitchNodeConfig
  | LoopNodeConfig
  | ValidateNodeConfig
  | DelayNodeConfig
  | ActionNodeConfig
  | BufferNodeConfig
  | FilterNodeConfig
  | ErrorHandlerNodeConfig
  | MergeNodeConfig
  | SubWorkflowNodeConfig
  | SetContextNodeConfig
  | AgentGetMessagesNodeConfig
  | AgentAddMessageNodeConfig
  | AgentUpdateSessionContextNodeConfig
  | AgentDeleteMessagesNodeConfig
  | AgentClearMemoryNodeConfig
  | AgentMessageStatsNodeConfig
  | AgentCleanupSessionsNodeConfig
  | SQLNodeConfig
  | CloudStorageNodeConfig
  | FileStorageNodeConfig
  | HTTPResponseNodeConfig
  | EmailNodeConfig
  | WebhookWaitNodeConfig
  | VideoGenerationNodeConfig
  | SpeechToTextNodeConfig
  | TextToSpeechNodeConfig
  | HubSpotNodeConfig
  | NanoBananaNodeConfig
  | Record<string, unknown>; // Fallback for unknown types

// ============================================================================
// Node Type to Config Mapping
// ============================================================================

export interface NodeConfigMap {
  [NodeType.AI_AGENT]: AIAgentNodeConfig;
  [NodeType.HTTP]: HTTPNodeConfig;
  [NodeType.SEND_MESSAGE]: SendMessageNodeConfig;
  [NodeType.TRANSFORM]: TransformNodeConfig;
  [NodeType.CONDITION]: ConditionNodeConfig;
  [NodeType.SWITCH]: SwitchNodeConfig;
  [NodeType.LOOP]: LoopNodeConfig;
  [NodeType.VALIDATE]: ValidateNodeConfig;
  [NodeType.DELAY]: DelayNodeConfig;
  [NodeType.ACTION]: ActionNodeConfig;
  [NodeType.BUFFER]: BufferNodeConfig;
  [NodeType.FILTER]: FilterNodeConfig;
  [NodeType.ERROR_HANDLER]: ErrorHandlerNodeConfig;
  [NodeType.MERGE]: MergeNodeConfig;
  [NodeType.SUB_WORKFLOW]: SubWorkflowNodeConfig;
  [NodeType.SET_CONTEXT]: SetContextNodeConfig;
  [NodeType.AGENT_GET_MESSAGES]: AgentGetMessagesNodeConfig;
  [NodeType.AGENT_ADD_MESSAGE]: AgentAddMessageNodeConfig;
  [NodeType.AGENT_UPDATE_SESSION_CONTEXT]: AgentUpdateSessionContextNodeConfig;
  [NodeType.AGENT_DELETE_MESSAGES]: AgentDeleteMessagesNodeConfig;
  [NodeType.AGENT_CLEAR_MEMORY]: AgentClearMemoryNodeConfig;
  [NodeType.AGENT_MESSAGE_STATS]: AgentMessageStatsNodeConfig;
  [NodeType.AGENT_CLEANUP_SESSIONS]: AgentCleanupSessionsNodeConfig;
  [NodeType.SQL]: SQLNodeConfig;
  [NodeType.CLOUD_STORAGE]: CloudStorageNodeConfig;
  [NodeType.FILE_STORAGE]: FileStorageNodeConfig;
  [NodeType.HTTP_RESPONSE]: HTTPResponseNodeConfig;
  [NodeType.EMAIL]: EmailNodeConfig;
  [NodeType.WEBHOOK_WAIT]: WebhookWaitNodeConfig;
  [NodeType.VIDEO_GENERATION]: VideoGenerationNodeConfig;
  [NodeType.SPEECH_TO_TEXT]: SpeechToTextNodeConfig;
  [NodeType.TEXT_TO_SPEECH]: TextToSpeechNodeConfig;
  [NodeType.HUBSPOT]: HubSpotNodeConfig;
  [NodeType.NANO_BANANA]: NanoBananaNodeConfig;
}

// ============================================================================
// Node Metadata (for UI display)
// ============================================================================

export interface NodeMetadata {
  type: NodeType;
  displayName: string;
  description: string;
  icon: string;
  category: NodeCategory;
}

export const NODE_METADATA: Record<NodeType, NodeMetadata> = {
  [NodeType.AI_AGENT]: {
    type: NodeType.AI_AGENT,
    displayName: "AI Agent",
    description: "Execute AI tasks with LLM models (OpenAI, Claude, etc.)",
    icon: "🤖",
    category: "AI",
  },
  [NodeType.HTTP]: {
    type: NodeType.HTTP,
    displayName: "HTTP Request",
    description: "Make HTTP/REST API calls",
    icon: "🌐",
    category: "Integration",
  },
  [NodeType.SEND_MESSAGE]: {
    type: NodeType.SEND_MESSAGE,
    displayName: "Send Message",
    description: "Send messages via channels (WhatsApp, SMS, etc.)",
    icon: "💬",
    category: "Communication",
  },
  [NodeType.TRANSFORM]: {
    type: NodeType.TRANSFORM,
    displayName: "Transform Data",
    description: "Map and transform data fields",
    icon: "🔄",
    category: "Data",
  },
  [NodeType.CONDITION]: {
    type: NodeType.CONDITION,
    displayName: "Condition",
    description: "Branch workflow based on conditions",
    icon: "🔀",
    category: "Logic",
  },
  [NodeType.SWITCH]: {
    type: NodeType.SWITCH,
    displayName: "Switch",
    description: "Route to different nodes based on value",
    icon: "🎛️",
    category: "Logic",
  },
  [NodeType.LOOP]: {
    type: NodeType.LOOP,
    displayName: "Loop",
    description: "Iterate over arrays or collections",
    icon: "🔁",
    category: "Logic",
  },
  [NodeType.VALIDATE]: {
    type: NodeType.VALIDATE,
    displayName: "Validate Data",
    description: "Validate input data against rules",
    icon: "✅",
    category: "Data",
  },
  [NodeType.DELAY]: {
    type: NodeType.DELAY,
    displayName: "Delay",
    description: "Pause workflow execution",
    icon: "⏱️",
    category: "Control",
  },
  [NodeType.ACTION]: {
    type: NodeType.ACTION,
    displayName: "Action",
    description: "Execute custom actions",
    icon: "⚡",
    category: "Utility",
  },
  [NodeType.BUFFER]: {
    type: NodeType.BUFFER,
    displayName: "Buffer Messages",
    description: "Collect and buffer messages before processing",
    icon: "📦",
    category: "Data",
  },
  [NodeType.FILTER]: {
    type: NodeType.FILTER,
    displayName: "Filter Array",
    description: "Filter arrays based on conditions",
    icon: "🔍",
    category: "Data",
  },
  [NodeType.ERROR_HANDLER]: {
    type: NodeType.ERROR_HANDLER,
    displayName: "Error Handler",
    description: "Catch and handle errors with retry and fallback logic",
    icon: "🛡️",
    category: "Control",
  },
  [NodeType.MERGE]: {
    type: NodeType.MERGE,
    displayName: "Merge Data",
    description: "Combine data from multiple sources",
    icon: "🔀",
    category: "Data",
  },
  [NodeType.SUB_WORKFLOW]: {
    type: NodeType.SUB_WORKFLOW,
    displayName: "Execute Workflow",
    description: "Execute another workflow as a sub-workflow",
    icon: "🔄",
    category: "Control",
  },
  [NodeType.SET_CONTEXT]: {
    type: NodeType.SET_CONTEXT,
    displayName: "Set Context",
    description: "Set workflow context variables",
    icon: "📝",
    category: "Data",
  },
  [NodeType.AGENT_GET_MESSAGES]: {
    type: NodeType.AGENT_GET_MESSAGES,
    displayName: "Get Agent Messages",
    description: "Retrieve messages from agent conversation",
    icon: "📨",
    category: "Agent",
  },
  [NodeType.AGENT_ADD_MESSAGE]: {
    type: NodeType.AGENT_ADD_MESSAGE,
    displayName: "Add Agent Message",
    description: "Add a message to agent conversation",
    icon: "💬",
    category: "Agent",
  },
  [NodeType.AGENT_UPDATE_SESSION_CONTEXT]: {
    type: NodeType.AGENT_UPDATE_SESSION_CONTEXT,
    displayName: "Update Session Context",
    description: "Update agent session context variables",
    icon: "🔄",
    category: "Agent",
  },
  [NodeType.AGENT_DELETE_MESSAGES]: {
    type: NodeType.AGENT_DELETE_MESSAGES,
    displayName: "Delete Agent Messages",
    description: "Delete messages from agent conversation",
    icon: "🗑️",
    category: "Agent",
  },
  [NodeType.AGENT_CLEAR_MEMORY]: {
    type: NodeType.AGENT_CLEAR_MEMORY,
    displayName: "Clear Agent Memory",
    description: "Clear agent conversation memory",
    icon: "🧹",
    category: "Agent",
  },
  [NodeType.AGENT_MESSAGE_STATS]: {
    type: NodeType.AGENT_MESSAGE_STATS,
    displayName: "Agent Message Stats",
    description: "Get statistics about agent messages",
    icon: "📊",
    category: "Agent",
  },
  [NodeType.AGENT_CLEANUP_SESSIONS]: {
    type: NodeType.AGENT_CLEANUP_SESSIONS,
    displayName: "Cleanup Agent Sessions",
    description: "Delete old/inactive agent sessions",
    icon: "🧹",
    category: "Agent",
  },
  [NodeType.SQL]: {
    type: NodeType.SQL,
    displayName: "SQL Query",
    description: "Execute SQL queries on databases",
    icon: "🗄️",
    category: "Database",
  },
  [NodeType.CLOUD_STORAGE]: {
    type: NodeType.CLOUD_STORAGE,
    displayName: "Cloud Storage",
    description: "Upload, download, manage files in GCS/S3/Azure",
    icon: "☁️",
    category: "Storage",
  },
  [NodeType.FILE_STORAGE]: {
    type: NodeType.FILE_STORAGE,
    displayName: "File Storage",
    description: "Manage files in SharePoint and Google Drive",
    icon: "📁",
    category: "File Storage",
  },
  [NodeType.HTTP_RESPONSE]: {
    type: NodeType.HTTP_RESPONSE,
    displayName: "HTTP Response",
    description: "Format HTTP response for synchronous webhooks",
    icon: "📤",
    category: "Communication",
  },
  [NodeType.EMAIL]: {
    type: NodeType.EMAIL,
    displayName: "Send Email",
    description: "Send emails via SMTP or email services",
    icon: "📧",
    category: "Communication",
  },
  [NodeType.NANO_BANANA]: {
    type: NodeType.NANO_BANANA,
    displayName: "Serverless Function",
    description: "Execute serverless functions",
    icon: "🍌",
    category: "Integration",
  },
  [NodeType.WEBHOOK_WAIT]: {
    type: NodeType.WEBHOOK_WAIT,
    displayName: "Webhook Wait",
    description: "Wait for external webhook callback",
    icon: "⏳",
    category: "Control",
  },
  [NodeType.VIDEO_GENERATION]: {
    type: NodeType.VIDEO_GENERATION,
    displayName: "Video Generation",
    description: "Generate videos using AI",
    icon: "🎬",
    category: "AI",
  },
  [NodeType.AGENT_CREATE_SESSION]: {
    type: NodeType.AGENT_CREATE_SESSION,
    displayName: "Create Agent Session",
    description: "Create a new agent session",
    icon: "🆕",
    category: "Agent",
  },
  [NodeType.SPEECH_TO_TEXT]: {
    type: NodeType.SPEECH_TO_TEXT,
    displayName: "Speech to Text",
    description: "Convert audio to text",
    icon: "🎤",
    category: "AI",
  },
  [NodeType.TEXT_TO_SPEECH]: {
    type: NodeType.TEXT_TO_SPEECH,
    displayName: "Text to Speech",
    description: "Convert text to audio",
    icon: "🔊",
    category: "AI",
  },
  [NodeType.HUBSPOT]: {
    type: NodeType.HUBSPOT,
    displayName: "HubSpot",
    description: "Interact with HubSpot CRM",
    icon: "🔶",
    category: "Integration",
  },
};

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get node metadata by type
 */
export function getNodeMetadata(type: NodeType): NodeMetadata | undefined {
  return NODE_METADATA[type];
}

/**
 * Get all nodes by category
 */
export function getNodesByCategory(category: NodeCategory): NodeMetadata[] {
  return Object.values(NODE_METADATA).filter((m) => m.category === category);
}

/**
 * Get all available node categories
 */
export function getAllCategories(): NodeCategory[] {
  const categories = new Set<NodeCategory>();
  Object.values(NODE_METADATA).forEach((m) => categories.add(m.category));
  return Array.from(categories);
}

/**
 * Create a default config for a node type
 */
export function createDefaultNodeConfig(
  type: NodeType,
): Record<string, unknown> {
  switch (type) {
    case NodeType.AI_AGENT:
      return {
        provider: "openai",
        model: "gpt-4",
        system_prompt: "",
        temperature: 0.7,
        max_tokens: 1000,
      };
    case NodeType.HTTP:
      return {
        method: "GET",
        url: "",
        timeout: 30,
      };
    case NodeType.SEND_MESSAGE:
      return {
        channel_id: "",
        recipient_id: "",
        text: "",
        message_type: "text",
      };
    case NodeType.CONDITION:
      return {
        condition_type: "equals",
        field: "",
        value: "",
      };
    case NodeType.DELAY:
      return {
        duration: "5s",
      };
    case NodeType.SQL:
      return {
        database_engine: "postgres",
        query_type: "select",
        query: "",
        output_format: "array",
      };
    default:
      return {};
  }
}
