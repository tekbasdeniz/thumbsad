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

type IntakeConfig = NonNullable<ReturnType<typeof intakeConfig>>;

async function callIntake(config: IntakeConfig, payload: Record<string, unknown>) {
  const response = await fetch(config.url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, key: config.key }),
    cache: "no-store",
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error("INTAKE_REQUEST_FAILED");
  const data: unknown = await response.json();
  if (!data || typeof data !== "object" || !("success" in data) ||
      data.success !== true || !("id" in data) || data.id !== payload.id) {
    throw new Error("INTAKE_NOT_ACKNOWLEDGED");
  }
  return data;
}

export async function savePitchDeckApplication(
  config: IntakeConfig,
  payload: { id: string; mode: "live" | "qa"; brief: Record<string, string>; pdf: string },
) {
  await callIntake(config, payload);
}

export async function lookupPitchDeckApproval(config: IntakeConfig, id: string, mode: "live" | "qa") {
  const data = await callIntake(config, { id, mode, action: "payment_status" });
  if (!("approved" in data) || typeof data.approved !== "boolean") {
    throw new Error("INTAKE_APPROVAL_NOT_ACKNOWLEDGED");
  }
  return data.approved;
}

export function configuredPaytrLink() {
  const value = process.env.PITCH_DECK_PAYTR_URL;
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.origin === "https://www.paytr.com" && /^\/link\/[A-Za-z0-9]+$/.test(url.pathname) &&
        !url.search && !url.hash && !url.username && !url.password) return url.href;
  } catch {
    // Invalid checkout destinations leave payments disabled.
  }
}
