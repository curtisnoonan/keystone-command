import { Button } from "@/components/ui/button";
import { copyText } from "@/lib/clipboard";
import { useState } from "react";

export function CopyButton({
  text,
  label = "Copy",
  fallbackLabel = "Select and copy manually",
}: {
  text: string;
  label?: string;
  fallbackLabel?: string;
}) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="secondary"
        onClick={async () => {
          const result = await copyText(text);
          setStatus(result);
        }}
      >
        {status === "copied" ? "Copied" : status === "failed" ? "Copy failed" : label}
      </Button>
      <span className="sr-only" aria-live="polite">
        {status === "copied" ? "Copied to clipboard" : status === "failed" ? "Copy failed" : ""}
      </span>
      <label className="block text-sm text-muted">
        {fallbackLabel}
        <textarea
          className="mt-1 min-h-24 w-full rounded-md border border-border bg-bg p-2 font-mono text-xs"
          readOnly
          value={text}
        />
      </label>
    </div>
  );
}
