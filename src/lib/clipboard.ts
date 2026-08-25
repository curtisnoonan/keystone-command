export async function copyText(text: string): Promise<"copied" | "failed"> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return "copied";
    }
    return "failed";
  } catch {
    return "failed";
  }
}
