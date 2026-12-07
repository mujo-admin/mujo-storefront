/**
 * Awin — tell the affiliate network about a sale one of its partners sent.
 *
 * A publication's link reaches us with `?awc=<click id>` (Awin adds it to every
 * link). The click id is saved with the rest of the visit's attribution (the
 * `mujo_attr` cookie), stored on the Stripe session at checkout, and reported
 * from the Stripe webhook here, through Awin's Conversion API. Nothing runs in
 * the shopper's browser.
 *
 * Programme terms (Kinga, 2026-12-07):
 *   - a new customer's first order only (first subscription order included),
 *     so renewals and returning customers are never reported;
 *   - the amount is the goods after discounts, without shipping and tax.
 * The commission rate itself lives in Awin, per partner.
 *
 * Last click wins: a later visit from an ad or an email replaces the saved
 * attribution, so an order only carries `awc` when Awin was the last source.
 *
 * Env:
 *   AWIN_ADVERTISER_ID   111374
 *   AWIN_API_TOKEN       Awin API token (sent as `x-api-key`)
 *   AWIN_TEST_MODE       "true" on previews: Awin accepts the order but does
 *                        not record it
 */

import { and, eq, ne } from "drizzle-orm";
import { db, orderMirror } from "db";
import type { OrderFacts } from "lib/shopify-order-builder";

const ENDPOINT = "https://api.awin.com/s2s/advertiser";

export type AwinSale = {
  /** Awin click id from the landing URL. No click id, nothing to report. */
  awc: string | undefined;
  /** Shown to the partner and to us in Awin: the Shopify order name. */
  orderReference: string;
  /** Goods after discounts, before shipping and tax, in cents. */
  amountCents: number;
  currency: string;
  promoCode?: string;
  /** Our customers.id, to check this is their first order. */
  customerId: string;
  /** The order_mirror charge id of this order, left out of that check. */
  chargeId: string;
};

/** Goods after discounts, before shipping and tax. */
export function awinAmountCents(facts: OrderFacts): number {
  const goods = facts.lines.reduce((sum, l) => sum + l.subtotalCents, 0);
  return Math.max(0, goods - (facts.discount?.amountCents ?? 0));
}

/** Build the request body. Exported for the check script. */
export function awinOrderBody(sale: AwinSale, isTest: boolean) {
  const amount = Number((sale.amountCents / 100).toFixed(2));
  return {
    orders: [
      {
        orderReference: encodeURIComponent(sale.orderReference).slice(0, 50),
        amount,
        channel: "aw",
        currency: sale.currency.toUpperCase(),
        awc: sale.awc,
        customerAcquisition: "NEW",
        ...(sale.promoCode
          ? { voucher: encodeURIComponent(sale.promoCode) }
          : {}),
        ...(isTest ? { isTest: true } : {}),
        commissionGroups: [{ code: "DEFAULT", amount }],
      },
    ],
  };
}

async function hasEarlierOrder(
  customerId: string,
  chargeId: string,
): Promise<boolean> {
  const rows = await db
    .select({ id: orderMirror.id })
    .from(orderMirror)
    .where(
      and(
        eq(orderMirror.customerId, customerId),
        ne(orderMirror.stripeChargeId, chargeId),
      ),
    )
    .limit(1);
  return rows.length > 0;
}

/**
 * Report one sale to Awin. Never throws: affiliate tracking must not fail an
 * order. Returns what happened, for the handler's log line.
 */
export async function sendAwinSale(
  sale: AwinSale,
): Promise<"sent" | "no-click" | "returning" | "zero" | "off" | "failed"> {
  if (!sale.awc) return "no-click";
  const advertiserId = process.env.AWIN_ADVERTISER_ID?.trim();
  const token = process.env.AWIN_API_TOKEN?.trim();
  if (!advertiserId || !token) {
    console.warn(
      "[awin] sale not sent: AWIN_ADVERTISER_ID or AWIN_API_TOKEN missing",
    );
    return "off";
  }
  if (sale.amountCents <= 0) return "zero";

  try {
    if (await hasEarlierOrder(sale.customerId, sale.chargeId)) {
      console.log("[awin] returning customer, not reported", {
        order: sale.orderReference,
      });
      return "returning";
    }
    const isTest = process.env.AWIN_TEST_MODE === "true";
    const res = await fetch(`${ENDPOINT}/${advertiserId}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": token },
      body: JSON.stringify(awinOrderBody(sale, isTest)),
      signal: AbortSignal.timeout(5000),
    });
    // 200 = recorded, 202 = accepted for later. 206 and above mean Awin
    // refused the order.
    if (res.status !== 200 && res.status !== 202) {
      console.error("[awin] sale rejected", res.status, await res.text());
      return "failed";
    }
    console.log("[awin] sale reported", {
      order: sale.orderReference,
      amountCents: sale.amountCents,
      test: isTest,
    });
    return "sent";
  } catch (err) {
    console.error("[awin] sale failed", err);
    return "failed";
  }
}
