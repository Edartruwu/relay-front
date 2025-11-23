import { workflowService } from "@/domains";
import { useEffect, useState, useMemo, useCallback } from "react";
import type { Workflow } from "@/domains/workflows/types";
import {
  Search,
  Plus,
  Pause,
  Play,
  MoreVertical,
  Clock,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Loader2,
  Zap,
  Edit,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useRouter } from "@tanstack/react-router";

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const loadWorkflows = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const workflows = await workflowService.getAllWorkflows();
      setWorkflows(workflows);
    } catch (err) {
      console.error("Failed to load workflows:", err);
      setError(err instanceof Error ? err.message : "Failed to load workflows");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorkflows();
  }, [loadWorkflows]);

  const filteredWorkflows = useMemo(() => {
    if (!searchQuery.trim()) return workflows;

    const query = searchQuery.toLowerCase();
    return workflows.filter(
      (wf) =>
        wf.name.toLowerCase().includes(query) ||
        wf.description?.toLowerCase().includes(query),
    );
  }, [workflows, searchQuery]);

  const stats = useMemo(() => {
    const active = workflows.filter((w) => w.is_active).length;
    return {
      active,
      inactive: workflows.length - active,
      total: workflows.length,
    };
  }, [workflows]);

  if (loading) {
    return <WorkflowsLoadingState />;
  }

  if (error) {
    return <WorkflowsErrorState error={error} onRetry={loadWorkflows} />;
  }

  return (
    <div className="container mx-auto p-6 space-y-8 max-w-7xl">
      {/* Header Section */}
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight">My Workflows</h1>
            <p className="text-muted-foreground">
              Manage and automate your workflows
            </p>
          </div>
          <Button
            onClick={function () {}}
            size="lg"
            className="gap-2 sm:w-auto w-full"
          >
            <Plus className="h-4 w-4" />
            Create Workflow
          </Button>
        </div>

        {/* Stats and Search */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="gap-1.5 px-3 py-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span className="font-semibold">{stats.active}</span>
              <span className="text-muted-foreground">Active</span>
            </Badge>
            <Badge variant="outline" className="gap-1.5 px-3 py-1.5">
              <Pause className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="font-semibold">{stats.inactive}</span>
              <span className="text-muted-foreground">Inactive</span>
            </Badge>
            <Badge variant="outline" className="gap-1.5 px-3 py-1.5">
              <Zap className="h-3.5 w-3.5 text-blue-600" />
              <span className="font-semibold">{stats.total}</span>
              <span className="text-muted-foreground">Total</span>
            </Badge>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search workflows..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
      </div>

      {/* Empty State */}
      {workflows.length === 0 && <WorkflowsEmptyState />}

      {/* No Results */}
      {workflows.length > 0 && filteredWorkflows.length === 0 && (
        <WorkflowsNoResults onClearSearch={() => setSearchQuery("")} />
      )}

      {/* Workflows Grid */}
      {filteredWorkflows.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredWorkflows.map((workflow) => (
            <WorkflowCard
              key={workflow.id}
              workflow={workflow}
              onUpdate={loadWorkflows}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// Workflow Card Component
// ============================================================================

interface WorkflowCardProps {
  workflow: Workflow;
  onUpdate: () => Promise<void>;
}

function WorkflowCard({ workflow, onUpdate }: WorkflowCardProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const router = useRouter();

  const handleAction = async (action: "deactivate" | "activate" | "delete") => {
    try {
      setIsProcessing(true);
      setActionError(null);

      switch (action) {
        case "deactivate":
          await workflowService.deactivateWorkflow(workflow.id);
          break;
        case "activate":
          await workflowService.activateWorkflow(workflow.id);
          break;
        case "delete":
          await workflowService.deleteWorkflow(workflow.id);
          setDeleteDialogOpen(false);
          break;
      }

      await onUpdate();
    } catch (err) {
      console.error(`Failed to ${action} workflow:`, err);
      setActionError(
        err instanceof Error ? err.message : `Failed to ${action} workflow`,
      );

      setTimeout(() => setActionError(null), 5000);
    } finally {
      setIsProcessing(false);
    }
  };

  const triggerTypeLabel = workflow.trigger.type
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (l) => l.toUpperCase());

  const formattedDate = workflow.updated_at
    ? new Date(workflow.updated_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  const isValidDate =
    workflow.updated_at && workflow.updated_at !== "0001-01-01T00:00:00Z";

  return (
    <>
      <Card className="group relative flex flex-col overflow-hidden transition-all hover:shadow-lg">
        {actionError && (
          <Alert
            variant="destructive"
            className="rounded-none border-x-0 border-t-0"
          >
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{actionError}</AlertDescription>
          </Alert>
        )}

        <CardHeader className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="line-clamp-1 text-xl">
              {workflow.name}
            </CardTitle>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0"
                  disabled={isProcessing}
                >
                  <MoreVertical className="h-4 w-4" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={function () {
                    router.navigate({
                      href: `/workflows/${workflow.id}`,
                    });
                  }}
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    handleAction(workflow.is_active ? "deactivate" : "activate")
                  }
                  disabled={isProcessing}
                >
                  {workflow.is_active ? (
                    <>
                      <Pause className="mr-2 h-4 w-4" />
                      Deactivate
                    </>
                  ) : (
                    <>
                      <Play className="mr-2 h-4 w-4" />
                      Activate
                    </>
                  )}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => setDeleteDialogOpen(true)}
                  disabled={isProcessing}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge
              variant={workflow.is_active ? "default" : "secondary"}
              className={cn(
                "gap-1",
                workflow.is_active &&
                  "bg-emerald-100 text-emerald-700 hover:bg-emerald-100",
              )}
            >
              {workflow.is_active ? (
                <CheckCircle2 className="h-3 w-3" />
              ) : (
                <Pause className="h-3 w-3" />
              )}
              {workflow.is_active ? "Active" : "Inactive"}
            </Badge>
            <Badge variant="outline" className="gap-1">
              <Zap className="h-3 w-3" />
              {triggerTypeLabel}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="flex-1">
          <CardDescription className="line-clamp-3">
            {workflow.description || "No description provided"}
          </CardDescription>
        </CardContent>

        <CardFooter className="border-t pt-4">
          <div className="flex w-full items-center gap-2 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            <span>
              {isValidDate ? `Updated ${formattedDate}` : "No updates yet"}
            </span>
          </div>
        </CardFooter>

        {isProcessing && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}
      </Card>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Workflow</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{workflow.name}"? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isProcessing}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleAction("delete")}
              disabled={isProcessing}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

// ============================================================================
// Loading State
// ============================================================================

function WorkflowsLoadingState() {
  return (
    <div className="container mx-auto p-6 space-y-8 max-w-7xl">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <Skeleton className="h-9 w-48" />
            <Skeleton className="h-5 w-64" />
          </div>
          <Skeleton className="h-11 w-full sm:w-40" />
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-2">
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-24" />
          </div>
          <Skeleton className="h-10 w-full sm:w-80" />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="space-y-3">
              <Skeleton className="h-6 w-3/4" />
              <div className="flex gap-2">
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-6 w-20" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </div>
            </CardContent>
            <CardFooter className="border-t pt-4">
              <Skeleton className="h-4 w-32" />
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// Error State
// ============================================================================

interface WorkflowsErrorStateProps {
  error: string;
  onRetry: () => void;
}

function WorkflowsErrorState({ error, onRetry }: WorkflowsErrorStateProps) {
  return (
    <div className="container mx-auto p-6 space-y-8 max-w-7xl">
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">My Workflows</h1>
          <p className="text-muted-foreground">
            Manage and automate your workflows
          </p>
        </div>
      </div>

      <Card className="border-destructive">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <div className="rounded-full bg-destructive/10 p-4 mb-4">
            <AlertCircle className="h-10 w-10 text-destructive" />
          </div>
          <h3 className="text-xl font-semibold mb-2">
            Failed to Load Workflows
          </h3>
          <p className="text-muted-foreground mb-6 max-w-md">{error}</p>
          <Button onClick={onRetry} variant="destructive">
            Try Again
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================================
// Empty State
// ============================================================================

function WorkflowsEmptyState() {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-16 text-center">
        <div className="rounded-full bg-muted p-4 mb-4">
          <Zap className="h-10 w-10 text-muted-foreground" />
        </div>
        <h3 className="text-2xl font-semibold mb-2">No workflows yet</h3>
        <p className="text-muted-foreground mb-6 max-w-md">
          Create your first workflow to start automating your tasks and boost
          productivity
        </p>
        <Button size="lg" className="gap-2">
          <Plus className="h-4 w-4" />
          Create Your First Workflow
        </Button>
      </CardContent>
    </Card>
  );
}

// ============================================================================
// No Results State
// ============================================================================

interface WorkflowsNoResultsProps {
  onClearSearch: () => void;
}

function WorkflowsNoResults({ onClearSearch }: WorkflowsNoResultsProps) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-16 text-center">
        <div className="rounded-full bg-muted p-4 mb-4">
          <Search className="h-10 w-10 text-muted-foreground" />
        </div>
        <h3 className="text-xl font-semibold mb-2">No workflows found</h3>
        <p className="text-muted-foreground mb-6">
          Try adjusting your search query or clear filters
        </p>
        <Button variant="outline" onClick={onClearSearch}>
          Clear Search
        </Button>
      </CardContent>
    </Card>
  );
}
