import {
  ReactFlow,
  Background,
  Controls,
  BackgroundVariant,
} from "@xyflow/react";
import { workflowService } from "@/domains";
import type { Workflow } from "@/domains/workflows/types";
import { useEffect, useState } from "react";
import { WorkflowSidebar } from "./sidebar";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "@tanstack/react-router";

export default function WorkflowEditor({ workflowID }: { workflowID: string }) {
  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const router = useRouter();

  useEffect(() => {
    getWorkflowData();
  }, []);

  async function getWorkflowData() {
    try {
      const wf = await workflowService.getWorkflow(workflowID);
      setWorkflow(wf.data);
      setIsLoading(false);
      console.log(workflow);
    } catch (error) {}
  }

  return (
    <section className="flex h-screen w-full">
      <WorkflowSidebar workflow={workflow!} isLoading={isLoading} />
      <div className="h-screen w-full">
        <Button
          onClick={function () {
            router.navigate({
              href: `/`,
            });
          }}
          className="fixed top-4 right-4 z-50"
        >
          <ArrowLeft /> Return to Workflows
        </Button>
        <ReactFlow proOptions={{ hideAttribution: true }}>
          <Background variant={BackgroundVariant.Cross} />
          <Controls />
        </ReactFlow>
      </div>
    </section>
  );
}
