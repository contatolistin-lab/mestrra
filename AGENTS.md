<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

- Keep the public home and subscription page on the shared SalesPage presentation so offer details and checkout remain consistent.
- Use shared mobile layout rules for headers, touch targets, safe-area navigation and scroll-contained tables; keep business behavior unchanged across viewport sizes.
- Use a captured demo workspace asset for landing-page product imagery so visitors inspect the actual app rather than fictional results.
- Type legacy payment-function database clients with the generated Database schema, including helper parameters, to avoid generic client inference resolving tables to never.
- Keep Copiloto's practical marketing generators in a browser-safe pure module and editable drafts in the tool view; this reuses catalog data without requiring a paid AI service or storing customer messages.
- Process short Reel edits locally with browser-lazy-loaded single-thread FFmpeg, CDN asset pointers, and a separate synchronous download action after rendering; this avoids server runtime incompatibility and preserves mobile download activation.
- Keep music catalog source links and license attribution alongside each distributed track, appending required credits to copied or downloaded captions; this preserves reuse permission for commercial posts.
- Derive stock and recipe unit costs through inventoryUnitCost without rounding before multiplication; this keeps all pricing views consistent with package prices.
- Gate reuse of profile financial inputs on pricing_inputs_confirmed and explicit user action; this distinguishes reviewed values from legacy defaults without overwriting historical data.
- Recover fixed-cost percentages from materials plus labor, not total cost including allocation; this makes saved pricing round-trip correctly.
