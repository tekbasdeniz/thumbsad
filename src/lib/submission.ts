/** A transport-level success alone does not prove the record was saved. */
export async function requireAcceptedSubmission(response: Response): Promise<void> {
  if (!response.ok) throw new Error("SUBMISSION_HTTP_ERROR");
  const result: unknown = await response.json();
  if (!result || typeof result !== "object" || Array.isArray(result) ||
      !("success" in result) || result.success !== true) {
    throw new Error("SUBMISSION_NOT_ACKNOWLEDGED");
  }
}
