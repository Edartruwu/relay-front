import apiClient from "@/lib/api";
import WorkflowsService from "./workflows/service";
import { env } from "@/lib/env";

const workflowService = new WorkflowsService({
  apiClient: apiClient,
  tenantId: env.relayTenantId,
});

export { workflowService };
