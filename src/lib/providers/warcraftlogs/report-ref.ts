export function parseReportReference(input: string): { code: string } | { error: string } {
  const trimmed = input.trim();
  const fromUrl = trimmed.match(/warcraftlogs\.com\/reports\/([A-Za-z0-9]{8,32})/i);
  const code = fromUrl?.[1] ?? (/^[A-Za-z0-9]{8,32}$/.test(trimmed) ? trimmed : null);
  if (!code) return { error: "Not a Warcraft Logs report code or supported report URL" };
  return { code };
}
