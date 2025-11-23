import type { Workflow } from "@/domains/workflows/types";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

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
          <>{/* Content will be added here */}</>
        )}
      </div>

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
