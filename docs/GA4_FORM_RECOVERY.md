# GA4 form recovery — review before production

Status: local code and automated tests verified; no production rollout or GTM/GA4 configuration change.

## Behavior

- Insights now posts to a same-origin API proxy. Only HTTP success **and JSON `{ "result": "success" }` from the existing upstream** produce a success screen and `newsletter_subscribe`.
- Webinar/pre-request registration now uses a same-origin proxy instead of an opaque no-cors response. An acknowledged save emits `generate_lead` with form_id=webinar.
- Existing upstream field names and endpoint environment names are preserved. The existing webinar fallback endpoint is server-side. The consent field used by Insights is checked locally and removed before forwarding.

- Synchronous in-flight/accepted guards prevent double submission within the mounted form; no automatic retries. This is not distributed server-side idempotency across reloads or network-uncertain retries.
- New analytics parameters are fixed form ID and normalized language only; no name, email, company, program title, form payload, URL or invented GA4 revenue.
- GA4 destination is explicit via send_to. Existing Google tag loader is reused, config uses send_page_view=false. No new global page-view installation.
- The new business events run only on the production apex/www hosts in production mode; preview, localhost and CMS paths are excluded. Existing unrelated page/event collection and consent settings are unchanged.
- Measurement failure cannot change an accepted form into a failed submission.
- No manual form_submit is added: enhanced-measurement form attempts must not be duplicated or treated as confirmed saves. These site forms do not create a TruOpt product account or complete a paid purchase; sign_up/purchase are not fabricated.

## Validation

- 51 Vitest tests pass: explicit acknowledgement, API boundaries, actual React components, retry/failure handling, duplicate submits, destination/privacy, and a real form → real route → stub upstream → real analytics helper test.
- `npm run typecheck` passes. Scoped ESLint and diff whitespace checks pass.
- Next production compilation and TypeScript pass. Full page generation is blocked by the missing local NEXT_PUBLIC_SANITY_PROJECT_ID; the configured Vercel preview build passed. Only the relevant endpoint configuration was read to match existing deployments; no environment settings were changed.

Tests use isolated DOM and mocked upstreams/gtag queues. They do not submit customer data, write real Sheets rows, contact Google Analytics collection, create accounts or process payments. They are not a substitute for staging/DebugView verification.

## Release gates

1. Upstream contracts verified read-only in Apps Script and matched to actual production endpoint configuration: Insights active version 7 and Webinar active version 6 both return `{ "result": "success" }` after sheet append, and error on failure. TruOpt assignment version 6 uses `{ "success": true }`. No script code or deployments changed. Insights `already_registered` is accepted but does not emit a new newsletter conversion. No production POST was made during this audit.
2. In staging, use a test form sink and test GA4 property/collector. Confirm accepted save=one business event, rejected/uncertain save=no business event; simulate double-click, retry, blocked tag and slow response. Production host gating deliberately suppresses these new events in ordinary preview builds; do not bypass it against the live GA4 property.
3. After approval and controlled rollout, verify real collection in Tag Assistant/DebugView and equal-period GA4 UI/API. Mark generate_lead as a key event only after its meaning and delivery are verified; keep newsletter subscriptions separate. No Admin changes are part of this branch.
4. Real TruOpt app sign_up and verified payment purchase require a separate application change and payment deduplication plan. No app or API product repository is changed here.

Rollback: revert this branch's code commit and deploy the prior production revision after approval. No Google tags, data filters, paid services, existing connections or CEO schedules are changed by this branch.
