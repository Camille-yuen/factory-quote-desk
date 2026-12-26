// Actions shared with other agent sites through the action bridge.
// Only public catalog reads are shared, to every site: they return what the
// public page shows (product lines, spec checklist), never prices or visitor
// data. draft_rfq is not shared; it runs only on this site's own page after
// the visitor confirms.
import { matchCatalog, checkSpecs } from "../site-actions.js";

export function registerActions(actions) {
  actions.register({
    name: "match_catalog",
    description: "Match a custom resin souvenir request to the factory product lines. Returns matched lines only; this site never quotes prices.",
    effect: "read",
    availability: "bridge",
    callerOrigins: ["*"],
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["text"],
      properties: { text: { type: "string", description: "The product description." } },
    },
    execute: (args) => matchCatalog(args.text),
  });
  actions.register({
    name: "check_specs",
    description: "Check which RFQ specs are still missing (product, size, quantity, packaging, logo, destination).",
    effect: "read",
    availability: "bridge",
    callerOrigins: ["*"],
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        product: { type: "string" },
        size: { type: "string" },
        quantity: { type: "string" },
        packaging: { type: "string" },
        logo: { type: "string" },
        destination: { type: "string" },
      },
    },
    execute: (args) => checkSpecs(args),
  });
}
