import { createFileRoute } from "@tanstack/react-router";
import { env } from "@/lib/env";
import ErrorCard from "@/components/error/card";
import WorkflowsPage from "@/components/workflows";

export const Route = createFileRoute("/")({
  component: RouteComponent,
});

function RouteComponent() {
  if (env.hasRelayApiKey() && env.hasRelayApiUrl()) {
    return (
      <main>
        <WorkflowsPage />
      </main>
    );
  }
  if (!env.hasRelayApiKey() || !env.hasRelayApiUrl()) {
    return (
      <main className="flex flex-col items-center justify-center min-h-screen">
        <ErrorCard
          errorBody={JSON.parse(
            `{"error": "missing env variables", "message": "add the relay base url and the relay api key"}`,
          )}
          errorTitle="Missing Authentication Variables"
        />
      </main>
    );
  }
}
