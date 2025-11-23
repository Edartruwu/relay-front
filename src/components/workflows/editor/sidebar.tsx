import type { Workflow } from "@/domains/workflows/types";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import WorkFlowTriggerForm from "./trigger-editor";
import WorkflowStatus from "./status-changer";
import { ScrollArea } from "@/components/ui/scroll-area";
import NodeList from "./nodes/nodelist";

interface WorkflowSidebarProps {
  className?: string;
  workflow: Workflow;
  isLoading: boolean;
}

export function WorkflowSidebar({
  className,
  workflow,
  isLoading,
}: WorkflowSidebarProps) {
  return (
    <aside
      className={cn(
        "flex h-full w-96 flex-col border-r border-gray-200 bg-white",
        className,
      )}
    >
      {/* Header */}
      <header className="flex h-16 items-center border-b border-gray-200 px-6">
        {isLoading ? (
          <Skeleton className="h-7 w-48" />
        ) : (
          <h2 className="text-lg font-semibold text-gray-900">
            {workflow.name}
          </h2>
        )}
      </header>

      <ScrollArea className="w-full h-[85%]">
        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="space-y-6">
              {/* Section 1 */}
              <div className="space-y-3">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-20 w-full" />
              </div>

              {/* Section 2 */}
              <div className="space-y-3">
                <Skeleton className="h-5 w-40" />
                <div className="space-y-2">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-3/4" />
                </div>
              </div>

              {/* Section 3 */}
              <div className="space-y-3">
                <Skeleton className="h-5 w-36" />
                <Skeleton className="h-32 w-full" />
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-col w-full gap-4">
                <div className="rounded-xl border bg-muted/60 px-4 py-3 flex flex-col gap-1">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Description
                  </p>
                  <p className="text-sm leading-relaxed text-foreground">
                    {workflow.description ||
                      "No description has been provided for this workflow yet."}
                  </p>
                </div>
                <Separator className="relative w-full" />
                <WorkflowStatus workflow={workflow} />
                <Separator className="relative w-full" />
                <WorkFlowTriggerForm workflow={workflow} />
                <Separator className="relative w-full" />
                <div>
                  <p className="font-semibold">All Nodes</p>
                  <NodeList />
                </div>
              </div>
            </>
          )}
        </div>
      </ScrollArea>
      {/* Footer */}
      <footer className="flex h-14 items-center border-t border-gray-200 px-6">
        {isLoading ? (
          <Skeleton className="h-4 w-28" />
        ) : (
          <p className="text-sm text-gray-500">Ready to build</p>
        )}
      </footer>
    </aside>
  );
}
