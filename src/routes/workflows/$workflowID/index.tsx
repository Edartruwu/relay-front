import WorkflowEditor from "@/components/workflows/editor";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/workflows/$workflowID/")({
  component: RouteComponent,
});

function RouteComponent() {
  const { workflowID } = Route.useParams();

  return (
    <main>
      <WorkflowEditor workflowID={workflowID} />
    </main>
  );
}
