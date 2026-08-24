import type { LogFinding, NormalizedCharacter, Role } from "@/lib/domain/types";

export function buildLogsCoach(character: NormalizedCharacter) {
  const role: Role = character.identity.role;
  const findings = character.logFindings.filter((f) => f.role === role || true);
  const prioritized = [...findings].sort((a, b) => b.confidence - a.confidence);
  return {
    role,
    disclaimer:
      "Logs Coach ranks improvement actions, not parse padding. Correlation is not causation. Fixture findings in demo mode are synthetic.",
    findings: prioritized,
    top: prioritized[0] as LogFinding | undefined,
  };
}
