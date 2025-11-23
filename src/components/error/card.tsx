import { AlertCircle, ChevronDown, ChevronUp, Copy } from "lucide-react";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

interface ErrorCardProps {
  errorTitle: string;
  errorBody: unknown;
  timestamp?: Date;
  onDismiss?: () => void;
}

export default function ErrorCard({
  errorTitle,
  errorBody,
  timestamp = new Date(),
  onDismiss,
}: ErrorCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const errorString = serializeError(errorBody);
  const preview = errorString.slice(0, 150);
  const needsExpansion = errorString.length > 150;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `${errorTitle}\n\n${errorString}\n\nTimestamp: ${timestamp.toISOString()}`,
      );
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy to clipboard:", err);
    }
  };

  return (
    <Card className="border-destructive/50 bg-destructive/5">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-destructive mt-0.5 shrink-0" />
            <div className="space-y-1">
              <CardTitle className="text-base font-semibold text-destructive">
                {errorTitle}
              </CardTitle>
              <time
                className="text-xs text-muted-foreground"
                dateTime={timestamp.toISOString()}
              >
                {timestamp.toLocaleString()}
              </time>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs font-medium transition-colors hover:bg-muted"
              aria-label="Copy error details"
            >
              <Copy className="h-3.5 w-3.5" />
              {isCopied ? "Copied!" : "Copy"}
            </button>
            {onDismiss && (
              <button
                onClick={onDismiss}
                className="text-xs text-muted-foreground hover:text-foreground"
                aria-label="Dismiss error"
              >
                ×
              </button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          <pre className="overflow-x-auto rounded-md bg-muted p-3 text-xs font-mono">
            <code>{isExpanded ? errorString : preview}</code>
          </pre>
          {needsExpansion && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
              aria-expanded={isExpanded}
            >
              {isExpanded ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" />
                  Show less
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" />
                  Show more ({errorString.length - preview.length} more
                  characters)
                </>
              )}
            </button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function serializeError(error: unknown): string {
  if (error instanceof Error) {
    return JSON.stringify(
      {
        name: error.name,
        message: error.message,
        stack: error.stack,
        cause: error.cause,
      },
      null,
      2,
    );
  }

  try {
    return JSON.stringify(error, null, 2);
  } catch {
    return String(error);
  }
}
