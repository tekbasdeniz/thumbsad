export function intakeConfig() {
  const endpoint = process.env.PITCH_DECK_INTAKE_URL;
  const key = process.env.PITCH_DECK_INTAKE_KEY;
  if (!endpoint || !key || !/^[a-f0-9]{64}$/.test(key)) return;
  try {
    const url = new URL(endpoint);
    if (url.origin === "https://script.google.com" &&
        /^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url.pathname) &&
        !url.search && !url.hash && !url.username && !url.password) return { url, key };
  } catch {
    // Unconfigured or invalid destinations fail closed.
  }
}

export async function savePitchDeckApplication(
  config: NonNullable<ReturnType<typeof intakeConfig>>,
  payload: { id: string; mode: "live" | "qa"; brief: Record<string, string>; pdf: string },
) {
  const response = await fetch(config.url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, key: config.key }),
    cache: "no-store",
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error("INTAKE_UPLOAD_FAILED");
  const data: unknown = await response.json();
  if (!data || typeof data !== "object" || !("success" in data) ||
      data.success !== true || !("id" in data) || data.id !== payload.id) {
    throw new Error("INTAKE_NOT_ACKNOWLEDGED");
  }
}
