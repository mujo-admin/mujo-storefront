// Stripe object IDs created by scripts/mirror-shopify-to-stripe.ts and other
// one-time setup scripts. Populated via env vars so test/staging/live can each
// hold a different set of IDs without code changes.
//
// Mirror script writes the shipping rate IDs to .env.local on first run.

export const SHIPPING_RATE_FREE_ID = process.env.STRIPE_SHIPPING_FREE_ID ?? "";
export const SHIPPING_RATE_FLAT_ID = process.env.STRIPE_SHIPPING_FLAT_ID ?? "";
// Express ($15) — optional paid speed upgrade. Empty until the rate is minted
// + the env var is set; buildShippingOptions() only offers Express when present,
// so checkout degrades gracefully (Free/Standard still work) before then.
//
// Switched OFF 2026-10-06 (Kinga): one shipping type only. Set to true to offer
// it again; the rate and env var are left in place.
export const EXPRESS_SHIPPING_ENABLED = false;
export const SHIPPING_RATE_EXPRESS_ID = EXPRESS_SHIPPING_ENABLED
  ? (process.env.STRIPE_SHIPPING_EXPRESS_ID ?? "")
  : "";

// Free shipping is earned at this merchandise subtotal (pre-discount) on
// one-time carts, OR whenever the cart contains a subscription. $100.
export const FREE_SHIPPING_THRESHOLD_CENTS = 10000;
// Doc constant mirroring the Express Stripe shipping-rate fixed amount.
// (FLAT_SHIPPING_CENTS lives in lib/cart/pricing.ts.)
export const EXPRESS_SHIPPING_CENTS = 1500;
// Express is suppressed on carts containing a print-on-demand merch item —
// POD express is slow and often costs Mujo more than $15. Flip to false to
// offer Express on merch carts and accept the margin/SLA risk.
export const SUPPRESS_EXPRESS_FOR_MERCH = true;

// Ritual Stripe Price IDs — populated by scripts/fetch-ritual-price-ids.mjs.
// Mirrored to NEXT_PUBLIC_* for client-side consumption by the PDP buy box.
// Price IDs are not secret (they're posted to /api/checkout-session from the browser).
//
// The 10-serving bag is one-time only (no subscription Price). Smaller bag,
// higher unit cost — never carries the MUJO_SUB_15 discount.
//
// The 25-serving subscription has THREE cadences (Subscription v2): the primary
// 4-week Price (`25-subscription`), the 6-week Price (`25-subscription-6wk`), and
// the 8-week Price (`25-subscription-8wk`). All list at the ALREADY-DISCOUNTED
// $50 — the flat 15% subscriber discount is baked into the Price, not a
// checkout coupon (see scripts/mirror-shopify-to-stripe.ts). This keeps Stripe
// Checkout's single discount slot free for a promotion code. Subscriptions start
// on the primary 4-week Price; the customer switches cadence from their account.
export const RITUAL_PRICE_IDS = {
  "10-onetime": process.env.NEXT_PUBLIC_RITUAL_PRICE_10_ONETIME ?? "",
  "25-onetime": process.env.NEXT_PUBLIC_RITUAL_PRICE_25_ONETIME ?? "",
  "25-subscription": process.env.NEXT_PUBLIC_RITUAL_PRICE_25_SUBSCRIPTION ?? "", // every 4 weeks (primary)
  "25-subscription-6wk":
    process.env.NEXT_PUBLIC_RITUAL_PRICE_25_SUBSCRIPTION_6W ?? "", // every 6 weeks
  "25-subscription-8wk":
    process.env.NEXT_PUBLIC_RITUAL_PRICE_25_SUBSCRIPTION_8W ?? "", // every 8 weeks
  "25-subscription-12wk":
    process.env.NEXT_PUBLIC_RITUAL_PRICE_25_SUBSCRIPTION_12W ?? "", // every 12 weeks
} as const;

// Ritual subscription Prices that are no longer sold but that existing
// subscribers still renew on (the $55.25 Prices from before the 2026-10 price
// change to $60 / $50). Comma-separated Price IDs. Keeps those
// subscribers' account pages and actions treating them as Ritual subscribers.
// Empty once everyone has been moved to the current Prices.
export const RITUAL_LEGACY_SUB_PRICE_IDS: string[] = (
  process.env.NEXT_PUBLIC_RITUAL_LEGACY_SUB_PRICE_IDS ?? ""
)
  .split(",")
  .map((id) => id.trim())
  .filter(Boolean);

// Protein Powder (Vanilla Bean, 450g / 15 servings). $45 one-time, $40
// subscription (save $5). Every 4 or 8 weeks, 2-order minimum.
// Created Stripe-only by scripts/create-protein-prices.mjs.
export const PROTEIN_PRICE_IDS = {
  onetime: process.env.NEXT_PUBLIC_PROTEIN_PRICE_ONETIME ?? "",
  "sub-2wk": process.env.NEXT_PUBLIC_PROTEIN_PRICE_SUB_2W ?? "",
  "sub-4wk": process.env.NEXT_PUBLIC_PROTEIN_PRICE_SUB_4W ?? "",
  "sub-6wk": process.env.NEXT_PUBLIC_PROTEIN_PRICE_SUB_6W ?? "",
  "sub-8wk": process.env.NEXT_PUBLIC_PROTEIN_PRICE_SUB_8W ?? "",
} as const;
export type ProteinCadence = "2wk" | "4wk" | "6wk" | "8wk";


/** True if this Price ID is any Protein Powder subscription Price. */
export function isProteinSubscriptionPrice(id: string): boolean {
  if (!id) return false;
  return (
    [
      PROTEIN_PRICE_IDS["sub-2wk"],
      PROTEIN_PRICE_IDS["sub-4wk"],
      PROTEIN_PRICE_IDS["sub-6wk"],
      PROTEIN_PRICE_IDS["sub-8wk"],
    ] as string[]
  ).includes(id);
}

/** True if this Price ID is any Ritual subscription Price (gates the frother gift). */
export function isRitualSubscriptionPrice(id: string): boolean {
  if (!id) return false;
  return (
    [
      RITUAL_PRICE_IDS["25-subscription"],
      RITUAL_PRICE_IDS["25-subscription-6wk"],
      RITUAL_PRICE_IDS["25-subscription-8wk"],
      RITUAL_PRICE_IDS["25-subscription-12wk"],
      ...RITUAL_LEGACY_SUB_PRICE_IDS,
    ] as string[]
  ).includes(id);
}

export type RitualSize = "10" | "25";
export type RitualPlan = "onetime" | "subscription";
/** Subscription cadence. Picked in the PDP subscribe box; changeable in account. */
export type RitualCadence = "4wk" | "6wk" | "8wk" | "12wk";

// ISO 3166-1 alpha-2 country codes accepted by Stripe Checkout shipping_address_collection.
// US-only per project_us_only_shipping memory. Expand as Mujo opens new ship-to regions.
export const SUPPORTED_COUNTRIES = ["US"] as const;

// Standing subscriber discount, as a whole-number percent. Single source of
// truth for the account "X% off retail" label + any "Save 15%" UI. The discount
// itself is BAKED INTO the subscription Price (mirrored at retail × (1 − 0.15));
// keep this in sync with SUBSCRIBER_DISCOUNT in scripts/mirror-shopify-to-stripe.ts.
export const SUBSCRIBER_DISCOUNT_PERCENT = 15;

// Stripe Coupon — RETAINED FOR LEGACY/MIGRATED SUBSCRIBERS ONLY. New subscription
// checkouts apply NO coupon (the 15% is in the Price, see above), so the discount
// box stays open for promo codes. Existing subscribers created before this change
// (and the not-yet-run Loop migration, per project_checkout_followups) sit on the
// legacy full-retail Price + this coupon, which nets the same $55.25.
export const SUBSCRIPTION_COUPON_ID =
  process.env.STRIPE_SUBSCRIPTION_COUPON_ID ?? "";
// Product-scoped twin of the above (applies_to the Ritual product only). The
// checkout routes prefer this so a MIXED cart discounts only the subscription
// line, not a one-time merch add-on. Falls back to SUBSCRIPTION_COUPON_ID when
// unset. NOT used by the Loop-migration webhook (which stays on the unscoped
// coupon by design — see scripts/scope-subscription-coupon.ts).
export const SUBSCRIPTION_COUPON_RITUAL_ID =
  process.env.STRIPE_SUBSCRIPTION_COUPON_RITUAL_ID ?? "";

// First-order subscriber gift (Subscription v2): a free rechargeable milk
// frother ships with the FIRST subscription order only (billing_reason
// subscription_create) — never charged, never on renewals.
// Toggle so the offer can be switched off without a deploy.
//   - FROTHER_GIFT_PRICE_ID: a $0 one-time Stripe Price on the frother product.
//     Added as a visible $0 line_item to the subscription Checkout Session so the
//     gift shows on Stripe's order summary; because it's a real $0 invoice line,
//     it then flows to the Shopify order automatically (variant-linked via the
//     Price's metadata.shopify_variant_id). One-time line items in subscription
//     mode bill only the first invoice, so renewals never include it.
//   - FROTHER_GIFT_VARIANT_GID: Mujo's single frother product's default variant —
//     used by the invoice.paid handler's fallback append (for any checkout path
//     that did not include the $0 line) so there is always exactly one frother.
export const FIRST_ORDER_FROTHER_GIFT_ENABLED =
  process.env.FIRST_ORDER_FROTHER_GIFT_ENABLED === "true";
export const FROTHER_GIFT_PRICE_ID = process.env.FROTHER_GIFT_PRICE_ID ?? "";
export const FROTHER_GIFT_VARIANT_GID =
  process.env.FROTHER_GIFT_VARIANT_GID ?? "";

// Merch Stripe Price IDs — populated by scripts/mirror-shopify-to-stripe.ts.
// Keys follow `{handle}_{color?}_{size?}` lowercased; `frother` is single-variant.
// Crew is asymmetric — Bone has no XS variant per Shopify; that combo is absent
// by design (not a missing env var). All merch Prices are one-time only.
export const MERCH_PRICE_IDS = {
  frother: process.env.NEXT_PUBLIC_MERCH_FROTHER ?? "",
  hat_white: process.env.NEXT_PUBLIC_MERCH_HAT_WHITE ?? "",
  hat_stone: process.env.NEXT_PUBLIC_MERCH_HAT_STONE ?? "",
  tee_desert_s: process.env.NEXT_PUBLIC_MERCH_TEE_DESERT_S ?? "",
  tee_desert_m: process.env.NEXT_PUBLIC_MERCH_TEE_DESERT_M ?? "",
  tee_desert_l: process.env.NEXT_PUBLIC_MERCH_TEE_DESERT_L ?? "",
  tee_desert_xl: process.env.NEXT_PUBLIC_MERCH_TEE_DESERT_XL ?? "",
  tee_white_s: process.env.NEXT_PUBLIC_MERCH_TEE_WHITE_S ?? "",
  tee_white_m: process.env.NEXT_PUBLIC_MERCH_TEE_WHITE_M ?? "",
  tee_white_l: process.env.NEXT_PUBLIC_MERCH_TEE_WHITE_L ?? "",
  tee_white_xl: process.env.NEXT_PUBLIC_MERCH_TEE_WHITE_XL ?? "",
  crew_bone_s: process.env.NEXT_PUBLIC_MERCH_CREW_BONE_S ?? "",
  crew_bone_m: process.env.NEXT_PUBLIC_MERCH_CREW_BONE_M ?? "",
  crew_bone_l: process.env.NEXT_PUBLIC_MERCH_CREW_BONE_L ?? "",
  crew_bone_xl: process.env.NEXT_PUBLIC_MERCH_CREW_BONE_XL ?? "",
  crew_sandstone_xs: process.env.NEXT_PUBLIC_MERCH_CREW_SANDSTONE_XS ?? "",
  crew_sandstone_s: process.env.NEXT_PUBLIC_MERCH_CREW_SANDSTONE_S ?? "",
  crew_sandstone_m: process.env.NEXT_PUBLIC_MERCH_CREW_SANDSTONE_M ?? "",
  crew_sandstone_l: process.env.NEXT_PUBLIC_MERCH_CREW_SANDSTONE_L ?? "",
  crew_sandstone_xl: process.env.NEXT_PUBLIC_MERCH_CREW_SANDSTONE_XL ?? "",
} as const;

export type MerchPriceKey = keyof typeof MERCH_PRICE_IDS;

// Merch that is sold out on the site, by Price key prefix ("crew" covers every
// crew_* Price). The product page cannot add it to the cart and checkout
// refuses it, so a cart that already holds one cannot be paid for. The visible
// "Sold out" button and shop label live in the page HTML
// (content/imported-html/merch_crew.html, mujo_shop_all.html): change both.
// Crewneck: sold out since 2026-12-22 while a new maker is chosen.
export const SOLD_OUT_MERCH: readonly string[] = ["crew"];

/** True for a merch Price key of a sold-out product (`crew_bone_m`). */
export function isSoldOutMerchKey(key: string): boolean {
  return SOLD_OUT_MERCH.includes(key.split("_")[0] ?? "");
}

/** True if this Stripe Price belongs to a sold-out merch product. */
export function isSoldOutPriceId(id: string): boolean {
  if (!id) return false;
  return Object.entries(MERCH_PRICE_IDS).some(
    ([key, priceId]) => priceId === id && isSoldOutMerchKey(key),
  );
}

// Every Stripe Price a shopper may put through checkout: the Ritual, the
// Protein Powder and the merch Prices above, and nothing else. The checkout
// route rejects any other Price ID, so a hand-built request cannot buy at an
// old, internal or $0 Price (the free-frother gift Price is deliberately NOT in
// this list: only the server adds it). Legacy subscription Prices are renewed
// on, never sold, so they are not sellable either.
const SELLABLE_PRICE_IDS: ReadonlySet<string> = new Set(
  [
    ...Object.values(RITUAL_PRICE_IDS),
    ...Object.values(PROTEIN_PRICE_IDS),
    ...Object.values(MERCH_PRICE_IDS),
  ].filter((id) => id && id !== FROTHER_GIFT_PRICE_ID),
);

/** True if this Price ID is one the storefront sells at checkout. */
export function isSellablePriceId(id: string): boolean {
  return SELLABLE_PRICE_IDS.has(id);
}
