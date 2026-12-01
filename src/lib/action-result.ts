// Server actions return errors as values instead of throwing: in a production
// build Next.js replaces thrown error messages with a generic one, so the admin
// would never see *why* something failed.
export type ActionResult = { ok: true } | { ok: false; error: string };

export class ActionError extends Error {}

export function toActionError(err: unknown, fallback = "Something went wrong. Please try again."): ActionResult {
  if (err instanceof ActionError) return { ok: false, error: err.message };
  if (err && typeof err === "object" && "code" in err) {
    const code = (err as { code?: string }).code;
    if (code === "P2002") return { ok: false, error: "That name / slug is already in use. Please choose another." };
    if (code === "P2025") return { ok: false, error: "This item no longer exists. Refresh the page." };
  }
  console.error("[action]", err);
  return { ok: false, error: fallback };
}
