Proposal document copy is stored as a complete JSON snapshot per proposal, preserving historical output when defaults change.
Server rental catalog is normalized, while each proposal stores full item, calculation, plan, clause, and document snapshots to preserve history.
Server rental compatibility and automatic pricing rules live in `serverRental.ts` so catalog, proposal editor, totals, and PDF stay consistent.
IT support proposals use native jsPDF A4 generation following server rental presentation; previews embed the same PDF, and long text and table rows paginate before drawing to avoid clipping.
RouteScroll centralizes navigation scrolling after editable content is ready; public simulators mark their starting section with data-navigation-start so all entry links share the same behavior while hash destinations remain supported.
CNPJ lookup uses the shared CnpjInput and public BrasilAPI adapter; query only user-entered valid CNPJs, cancel stale requests, and never refresh saved documents automatically to preserve history and keep internal client records private.
Contracts are generated in the admin from a saved proposal (`propostas/contrato.ts`); the full contract text is snapshotted in `propostas.config.contrato` on first generation and re-downloads reuse it.
