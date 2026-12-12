export type SubmissionAcknowledgement = { alreadyRegistered: boolean };

/** Only an explicit application acknowledgement proves acceptance. */
export async function requireAcceptedSubmission(
  response: Response,
  contract: "proxy" | "apps-script" = "proxy",
): Promise<SubmissionAcknowledgement> {
  if (!response.ok) throw new Error("SUBMISSION_HTTP_ERROR");
  const result: unknown = await response.json();
  if (!result || typeof result !== "object" || Array.isArray(result)) {
    throw new Error("SUBMISSION_NOT_ACKNOWLEDGED");
  }
  const value = result as Record<string, unknown>;
  const accepted = contract === "apps-script"
    ? value.result === "success" && !("success" in value && value.success !== true)
    : value.success === true && !("result" in value && value.result !== "success");
  if (!accepted || value.error) throw new Error("SUBMISSION_NOT_ACKNOWLEDGED");
  return { alreadyRegistered: contract === "apps-script"
    ? value.message === "already_registered" : value.alreadyRegistered === true };
}
