import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/armory/lookup")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const { lookupArmory, armoryHttpStatus } =
            await import("@/lib/server/armory-lookup.server");
          const result = await lookupArmory(body);
          return Response.json(result, { status: armoryHttpStatus(result.status) });
        } catch {
          return Response.json(
            { status: "error", message: "Invalid lookup request" },
            { status: 400 },
          );
        }
      },
    },
  },
});
