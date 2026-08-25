import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/account/delete")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { publicConfigStatus } = await import("@/lib/security/env.server");
        const cfg = publicConfigStatus();

        let userId: string | null = null;
        if (cfg.database) {
          try {
            const { auth, authConfigured } = await import("@/lib/auth/server");
            const { gateIdentityEnabled } = await import("@/lib/auth/gate-identity.server");
            if (authConfigured || gateIdentityEnabled()) {
              const session = await auth.api.getSession({ headers: request.headers });
              userId = session?.user?.id ?? null;
            }
          } catch {
            userId = null;
          }
        }

        const { deleteOwnedLiveAccountData } = await import("@/lib/server/delete-account.server");
        const result = await deleteOwnedLiveAccountData({
          databaseConfigured: cfg.database,
          userId,
        });
        return Response.json(
          { status: result.status, message: result.message },
          { status: result.httpStatus },
        );
      },
    },
  },
});
