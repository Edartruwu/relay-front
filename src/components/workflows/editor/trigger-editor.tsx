import { workflowService } from "@/domains";
import {
  TriggerType,
  type Workflow,
  type ScheduleType,
  type WebhookTriggerConfig,
  type ScheduleTriggerConfig,
  type ChannelWebhookTriggerFilters,
  type ToolCallTriggerConfig,
} from "@/domains/workflows/types";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useEffect, useState } from "react";
import { Loader2, Save, X, Plus } from "lucide-react";
import { toast } from "sonner";

type TriggerFormState = {
  type: TriggerType;
  config: Record<string, unknown>;
  filters: Record<string, unknown>;
};

export default function WorkFlowTriggerForm({
  workflow,
}: {
  workflow: Workflow;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [formState, setFormState] = useState<TriggerFormState>({
    type: workflow.trigger.type,
    config: workflow.trigger.config || {},
    filters: workflow.trigger.filters || {},
  });

  useEffect(() => {
    setFormState({
      type: workflow.trigger.type,
      config: workflow.trigger.config || {},
      filters: workflow.trigger.filters || {},
    });
    setHasChanges(false);
  }, [workflow.trigger]);

  const handleTriggerTypeChange = (newType: TriggerType) => {
    setFormState({
      type: newType,
      config: {},
      filters: {},
    });
    setHasChanges(true);
  };

  const updateConfig = <K extends keyof any>(key: K, value: unknown) => {
    setFormState((prev) => ({
      ...prev,
      config: { ...prev.config, [key]: value },
    }));
    setHasChanges(true);
  };

  const updateFilters = <K extends keyof any>(key: K, value: unknown) => {
    setFormState((prev) => ({
      ...prev,
      filters: { ...prev.filters, [key]: value },
    }));
    setHasChanges(true);
  };

  const removeConfigKey = (key: string) => {
    setFormState((prev) => {
      const newConfig = { ...prev.config };
      delete newConfig[key];
      return { ...prev, config: newConfig };
    });
    setHasChanges(true);
  };

  const removeFilterKey = (key: string) => {
    setFormState((prev) => {
      const newFilters = { ...prev.filters };
      delete newFilters[key];
      return { ...prev, filters: newFilters };
    });
    setHasChanges(true);
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      await workflowService.updateWorkflow(workflow.id, {
        trigger: {
          type: formState.type,
          config:
            Object.keys(formState.config).length > 0
              ? formState.config
              : undefined,
          filters:
            Object.keys(formState.filters).length > 0
              ? formState.filters
              : undefined,
        },
      });
      setHasChanges(false);
      toast.success("Trigger updated", {
        description: "Workflow trigger configuration saved successfully.",
      });
    } catch (error) {
      toast.error("Update failed", {
        description:
          error instanceof Error ? error.message : "Failed to update trigger",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatTriggerLabel = (type: TriggerType) =>
    type.toLowerCase().replace(/_/g, " ");

  return (
    <div className="rounded-xl border bg-muted/60 px-4 py-3 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Workflow Trigger Configuration
        </p>
        {hasChanges && (
          <Button
            size="sm"
            onClick={handleSave}
            disabled={isLoading}
            className="h-7"
          >
            {isLoading ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Save className="h-3 w-3" />
            )}
            <span className="ml-1.5">Save</span>
          </Button>
        )}
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="trigger-type">Trigger Type</Label>
          <Select
            value={formState.type}
            onValueChange={(value) =>
              handleTriggerTypeChange(value as TriggerType)
            }
          >
            <SelectTrigger id="trigger-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Available Triggers</SelectLabel>
                {Object.values(TriggerType).map((type) => (
                  <SelectItem key={type} value={type}>
                    {formatTriggerLabel(type)}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        {formState.type === TriggerType.WEBHOOK && (
          <WebhookConfigForm
            config={formState.config as Partial<WebhookTriggerConfig>}
            updateConfig={updateConfig}
            removeConfigKey={removeConfigKey}
          />
        )}

        {formState.type === TriggerType.SCHEDULE && (
          <ScheduleConfigForm
            config={formState.config as Partial<ScheduleTriggerConfig>}
            updateConfig={updateConfig}
            removeConfigKey={removeConfigKey}
          />
        )}

        {formState.type === TriggerType.CHANNEL_WEBHOOK && (
          <ChannelWebhookFiltersForm
            filters={formState.filters as Partial<ChannelWebhookTriggerFilters>}
            updateFilters={updateFilters}
            removeFilterKey={removeFilterKey}
          />
        )}

        {formState.type === TriggerType.TOOL_CALL && (
          <ToolCallConfigForm
            config={formState.config as Partial<ToolCallTriggerConfig>}
            updateConfig={updateConfig}
            removeConfigKey={removeConfigKey}
          />
        )}

        {formState.type === TriggerType.MANUAL && (
          <div className="text-sm text-muted-foreground py-2">
            Manual triggers require no additional configuration. This workflow
            can be triggered manually via API or UI.
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// Webhook Config Form
// ============================================================================

function WebhookConfigForm({
  config,
  updateConfig,
}: {
  config: Partial<WebhookTriggerConfig>;
  updateConfig: (key: string, value: unknown) => void;
  removeConfigKey: (key: string) => void;
}) {
  const [newMethod, setNewMethod] = useState("");
  const allowedMethods = config.allowed_methods || [];

  const addMethod = () => {
    if (!newMethod) return;
    const method = newMethod.toUpperCase() as
      | "GET"
      | "POST"
      | "PUT"
      | "PATCH"
      | "DELETE";
    if (!allowedMethods.includes(method)) {
      updateConfig("allowed_methods", [...allowedMethods, method]);
    }
    setNewMethod("");
  };

  const removeMethod = (method: string) => {
    updateConfig(
      "allowed_methods",
      allowedMethods.filter((m) => m !== method),
    );
  };

  return (
    <div className="space-y-3">
      <Separator />
      <div className="space-y-2">
        <Label htmlFor="webhook-secret">Secret (optional)</Label>
        <Input
          id="webhook-secret"
          type="password"
          placeholder="HMAC signature verification secret"
          value={config.secret || ""}
          onChange={(e) => updateConfig("secret", e.target.value || undefined)}
        />
        <p className="text-xs text-muted-foreground">
          Used for HMAC signature verification of incoming webhook requests
        </p>
      </div>

      <div className="space-y-2">
        <Label>Allowed HTTP Methods</Label>
        <div className="flex gap-2">
          <Select value={newMethod} onValueChange={setNewMethod}>
            <SelectTrigger className="flex-1">
              <SelectValue placeholder="Add method..." />
            </SelectTrigger>
            <SelectContent>
              {["GET", "POST", "PUT", "PATCH", "DELETE"].map((method) => (
                <SelectItem key={method} value={method}>
                  {method}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button size="icon" variant="outline" onClick={addMethod}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        {allowedMethods.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {allowedMethods.map((method) => (
              <Badge key={method} variant="secondary" className="gap-1">
                {method}
                <X
                  className="h-3 w-3 cursor-pointer hover:text-destructive"
                  onClick={() => removeMethod(method)}
                />
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// Schedule Config Form
// ============================================================================

function ScheduleConfigForm({
  config,
  updateConfig,
}: {
  config: Partial<ScheduleTriggerConfig>;
  updateConfig: (key: string, value: unknown) => void;
  removeConfigKey: (key: string) => void;
}) {
  const scheduleType = config.schedule_type || "cron";

  return (
    <div className="space-y-3">
      <Separator />
      <div className="space-y-2">
        <Label htmlFor="schedule-type">Schedule Type</Label>
        <Select
          value={scheduleType}
          onValueChange={(value) =>
            updateConfig("schedule_type", value as ScheduleType)
          }
        >
          <SelectTrigger id="schedule-type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="cron">Cron Expression</SelectItem>
            <SelectItem value="interval">Interval (seconds)</SelectItem>
            <SelectItem value="once">One-time Execution</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {scheduleType === "cron" && (
        <div className="space-y-2">
          <Label htmlFor="cron-expression">Cron Expression</Label>
          <Input
            id="cron-expression"
            placeholder="0 0 * * *"
            value={config.cron_expression || ""}
            onChange={(e) => updateConfig("cron_expression", e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Example: "0 0 * * *" runs daily at midnight
          </p>
        </div>
      )}

      {scheduleType === "interval" && (
        <div className="space-y-2">
          <Label htmlFor="interval-seconds">Interval (seconds)</Label>
          <Input
            id="interval-seconds"
            type="number"
            min="1"
            placeholder="3600"
            value={config.interval_seconds || ""}
            onChange={(e) =>
              updateConfig(
                "interval_seconds",
                parseInt(e.target.value) || undefined,
              )
            }
          />
          <p className="text-xs text-muted-foreground">
            Execution interval in seconds (e.g., 3600 = 1 hour)
          </p>
        </div>
      )}

      {scheduleType === "once" && (
        <div className="space-y-2">
          <Label htmlFor="scheduled-at">Scheduled Time</Label>
          <Input
            id="scheduled-at"
            type="datetime-local"
            value={config.scheduled_at ? config.scheduled_at.slice(0, 16) : ""}
            onChange={(e) =>
              updateConfig(
                "scheduled_at",
                e.target.value
                  ? new Date(e.target.value).toISOString()
                  : undefined,
              )
            }
          />
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="timezone">Timezone (optional)</Label>
        <Input
          id="timezone"
          placeholder="America/New_York"
          value={config.timezone || ""}
          onChange={(e) =>
            updateConfig("timezone", e.target.value || undefined)
          }
        />
        <p className="text-xs text-muted-foreground">
          IANA timezone identifier (defaults to UTC)
        </p>
      </div>
    </div>
  );
}

// ============================================================================
// Channel Webhook Filters Form
// ============================================================================

function ChannelWebhookFiltersForm({
  filters,
  updateFilters,
}: {
  filters: Partial<ChannelWebhookTriggerFilters>;
  updateFilters: (key: string, value: unknown) => void;
  removeFilterKey: (key: string) => void;
}) {
  const [newChannelId, setNewChannelId] = useState("");
  const channelIds = filters.channel_ids || [];

  const addChannelId = () => {
    if (!newChannelId.trim()) return;
    if (!channelIds.includes(newChannelId.trim())) {
      updateFilters("channel_ids", [...channelIds, newChannelId.trim()]);
    }
    setNewChannelId("");
  };

  const removeChannelId = (id: string) => {
    updateFilters(
      "channel_ids",
      channelIds.filter((cid) => cid !== id),
    );
  };

  return (
    <div className="space-y-3">
      <Separator />
      <div className="space-y-2">
        <Label htmlFor="channel-ids">Channel IDs</Label>
        <div className="flex gap-2">
          <Input
            id="channel-ids"
            placeholder="Enter channel ID"
            value={newChannelId}
            onChange={(e) => setNewChannelId(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addChannelId();
              }
            }}
          />
          <Button size="icon" variant="outline" onClick={addChannelId}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        {channelIds.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {channelIds.map((id) => (
              <Badge key={id} variant="secondary" className="gap-1">
                {id}
                <X
                  className="h-3 w-3 cursor-pointer hover:text-destructive"
                  onClick={() => removeChannelId(id)}
                />
              </Badge>
            ))}
          </div>
        )}
        <p className="text-xs text-muted-foreground">
          Workflow triggers when messages arrive on these channels
        </p>
      </div>
    </div>
  );
}

// ============================================================================
// Tool Call Config Form
// ============================================================================

function ToolCallConfigForm({
  config,
  updateConfig,
}: {
  config: Partial<ToolCallTriggerConfig>;
  updateConfig: (key: string, value: unknown) => void;
  removeConfigKey: (key: string) => void;
}) {
  return (
    <div className="space-y-3">
      <Separator />
      <div className="space-y-2">
        <Label htmlFor="tool-id">Tool ID (optional)</Label>
        <Input
          id="tool-id"
          placeholder="tool-unique-identifier"
          value={config.tool_id || ""}
          onChange={(e) => updateConfig("tool_id", e.target.value || undefined)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="tool-name">Tool Name Pattern (optional)</Label>
        <Input
          id="tool-name"
          placeholder="tool_name_pattern"
          value={config.tool_name || ""}
          onChange={(e) =>
            updateConfig("tool_name", e.target.value || undefined)
          }
        />
        <p className="text-xs text-muted-foreground">
          Pattern to match tool names that trigger this workflow
        </p>
      </div>
    </div>
  );
}
