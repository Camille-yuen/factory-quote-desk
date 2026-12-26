// Registers Factory Quote Desk operations with the agent runtime.
// agent-manifest.json loads this module; names in actions.agentTools become
// website_<name> tools. No prices anywhere by design: the desk drafts RFQs,
// it never quotes. Nothing is emailed or stored.
export const CATALOG = [
  { id: "fridge-magnets", name: "Resin fridge magnets", keywords: ["magnet", "fridge"] },
  { id: "figurines", name: "Resin figurines & mascots", keywords: ["figurine", "mascot", "statue"] },
  { id: "landmark-models", name: "Landmark & stadium models", keywords: ["model", "stadium", "landmark", "building"] },
  { id: "keychains", name: "Resin keychains", keywords: ["keychain", "keyring"] },
  { id: "snow-globes", name: "Snow globes", keywords: ["snow globe", "globe"] },
  { id: "dried-flower", name: "Dried-flower resin gifts", keywords: ["flower", "dried"] },
];
export const REQUIRED = ["product", "size", "quantity", "packaging", "logo", "destination"];

export function matchCatalog(text) {
  const t = String(text || "").toLowerCase();
  const hits = CATALOG.filter((c) => c.keywords.some((k) => t.includes(k)));
  const matches = (hits.length ? hits : CATALOG).map(({ id, name }) => ({ id, name }));
  return { ok: true, matches, note: "Catalog match only. No prices are quoted on this site." };
}
export function checkSpecs(spec = {}) {
  const missing = REQUIRED.filter((f) => !spec[f]);
  return { ok: true, complete: missing.length === 0, missing };
}
export function draftRfq(spec = {}) {
  const { missing } = checkSpecs(spec);
  if (missing.length) return { ok: false, reason: "missing_specs", missing };
  const lines = REQUIRED.map((f) => `- ${f}: ${spec[f]}`).join("\n");
  return {
    ok: true,
    draft: `RFQ - Custom Resin Souvenir\n${lines}\nPlease quote FOB with packing details, sample fee and lead time. (Demo draft generated in your browser, not sent.)`,
  };
}

const specSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    product: { type: "string", description: "Product type, e.g. resin fridge magnets." },
    size: { type: "string", description: "Finished size, e.g. 6 cm." },
    quantity: { type: "string", description: "Quantity, e.g. 500 pieces." },
    packaging: { type: "string", description: "Packaging, e.g. white box." },
    logo: { type: "string", description: "Logo treatment, e.g. city logo on the front." },
    destination: { type: "string", description: "Destination country." },
  },
};

export function registerActions(actions) {
  actions.register({
    name: "match_catalog",
    description: "Match a custom resin souvenir request to the factory product lines. Call first when the visitor describes a product. Returns matched lines only; this site never quotes prices.",
    effect: "read",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["text"],
      properties: { text: { type: "string", description: "The visitor's product description." } },
    },
    execute: (args) => matchCatalog(args.text),
  });
  actions.register({
    name: "check_specs",
    description: "Check which RFQ specs are still missing (product, size, quantity, packaging, logo, destination). Call before drafting an RFQ.",
    effect: "read",
    inputSchema: specSchema,
    execute: (args) => checkSpecs(args),
  });
  actions.register({
    name: "draft_rfq",
    description: "Generate a structured English RFQ draft from all six specs. Call only when website_check_specs reports complete; the browser asks the visitor to confirm first. The draft is shown to the visitor and is not sent anywhere.",
    effect: "irreversible",
    inputSchema: { ...specSchema, required: [...REQUIRED] },
    execute: (args) => draftRfq(args),
  });
}
