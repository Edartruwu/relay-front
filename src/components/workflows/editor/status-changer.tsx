import { Switch } from "@/components/ui/switch";
import { workflowService } from "@/domains";
import type { Workflow } from "@/domains/workflows/types";
import { useEffect, useState } from "react";

export default function WorkflowStatus({ workflow }: { workflow: Workflow }) {
  const [active, setIsActive] = useState<boolean>(workflow.is_active);

  useEffect(() => {
    setIsActive(workflow.is_active);
  }, [workflow.is_active]);

  const handleToggle = async (checked: boolean) => {
    try {
      if (checked) {
        await workflowService.activateWorkflow(workflow.id);
      } else {
        await workflowService.deactivateWorkflow(workflow.id);
      }
      setIsActive(checked);
    } catch (error) {
      setIsActive(!checked);
      console.error("Failed to update workflow status:", error);
    }
  };

  return (
    <div className="rounded-xl border bg-muted/60 px-4 py-3 flex flex-col gap-1">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Workflow Status
      </p>
      <div className="flex flex-row items-center justify-between">
        <p className="text-sm leading-relaxed text-foreground">
          {active ? "On" : "Off"}
        </p>
        <Switch checked={active} onCheckedChange={handleToggle} />
      </div>
    </div>
  );
}
