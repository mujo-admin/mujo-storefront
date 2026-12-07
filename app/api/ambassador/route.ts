import { NextRequest } from "next/server";
import { z } from "zod";
import { Resend } from "resend";
import { subscribeToList, trackEvent } from "lib/klaviyo";

export const dynamic = "force-dynamic";

const requestSchema = z.object({
  // Honeypot — real people leave this blank; bots tend to fill every field.
  website: z.string().trim().max(200).optional(),
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email(),
  state: z.string().trim().min(1).max(80),
  // US-only program: the applicant must tick "I am a US-based creator with a
  // US audience". The form blocks it too; this stops a direct POST.
  usCreator: z.literal("yes"),
  platform: z.string().trim().min(1).max(60),
  profileLink: z.string().trim().min(1).max(300),
  otherLinks: z.string().trim().max(400).optional(),
  whoYouAre: z.string().trim().min(1).max(80),
  audience: z.string().trim().min(1).max(300),
  audienceSize: z.string().trim().min(1).max(40),
  engagement: z.string().trim().max(120).optional(),
  usesMujo: z.string().trim().min(1).max(60),
  why: z.string().trim().min(1).max(2000),
  extra: z.string().trim().max(2000).optional(),
});

/**
 * POST target for <AmbassadorForm /> (the /ambassador apply section).
 * 1. Subscribes the applicant to the Klaviyo master list with
 *    `ambassador_applicant: true` + every answer as a profile property, so
 *    the segment is ready for an approval / welcome-kit flow.
 * 2. Sends the full application to hello@mujoworld.com via Resend, reply-to
 *    set to the applicant so Kinga can reply in one tap.
 */
export async function POST(req: NextRequest) {
  let parsed: z.infer<typeof requestSchema>;
  try {
    parsed = requestSchema.parse(await req.json());
  } catch (err) {
    return Response.json(
      {
        error: "invalid_request",
        details: err instanceof z.ZodError ? err.issues : String(err),
      },
      { status: 400 },
    );
  }

  // Honeypot tripped — silently accept (return ok so the bot sees success)
  // but do nothing. Never email or subscribe.
  if (parsed.website && parsed.website.trim()) {
    return Response.json({ ok: true });
  }

  // Single-master-list pattern: ambassador applications go to the master
  // newsletter list, tagged `ambassador_applicant` for segmentation.
  const listId =
    process.env.KLAVIYO_NEWSLETTER_LIST_ID?.trim() ||
    process.env.KLAVIYO_LEMNA_LIST_ID?.trim();
  if (listId) {
    try {
      await subscribeToList({
        email: parsed.email,
        listId,
        customSource: "Ambassador application",
        properties: {
          $first_name: parsed.name,
          ambassador_applicant: true,
          source: "Ambassador application",
          AmbassadorCountry: "United States",
          AmbassadorState: parsed.state,
          AmbassadorUSCreator: true,
          AmbassadorPlatform: parsed.platform,
          AmbassadorProfileLink: parsed.profileLink,
          AmbassadorOtherLinks: parsed.otherLinks ?? null,
          AmbassadorWhoYouAre: parsed.whoYouAre,
          AmbassadorAudience: parsed.audience.slice(0, 300),
          AmbassadorAudienceSize: parsed.audienceSize,
          AmbassadorEngagement: parsed.engagement ?? null,
          AmbassadorUsesMujo: parsed.usesMujo,
          AmbassadorWhy: parsed.why.slice(0, 500),
          AmbassadorExtra: parsed.extra ? parsed.extra.slice(0, 500) : null,
        },
      });
    } catch (err) {
      console.error("[ambassador] Klaviyo subscribe failed", err);
    }
  }

  // Fire a Klaviyo metric event. This is the reliable flow trigger: a
  // metric-triggered flow ("When someone does Submitted Ambassador
  // Application") fires in real-time for EVERYONE — new leads, existing
  // subscribers, and current customers alike — unlike list/segment triggers
  // which miss people already on the list or lag on API-set properties.
  try {
    await trackEvent({
      email: parsed.email,
      metric: "Submitted Ambassador Application",
      properties: {
        Name: parsed.name,
        Country: "United States",
        State: parsed.state,
        Platform: parsed.platform,
        ProfileLink: parsed.profileLink,
        OtherLinks: parsed.otherLinks ?? null,
        WhoYouAre: parsed.whoYouAre,
        Audience: parsed.audience,
        AudienceSize: parsed.audienceSize,
        Engagement: parsed.engagement ?? null,
        UsesMujo: parsed.usesMujo,
        Why: parsed.why.slice(0, 500),
      },
    });
  } catch (err) {
    console.error("[ambassador] Klaviyo trackEvent failed", err);
  }

  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const resend = new Resend(resendKey);
      await resend.emails.send({
        from: "Mujo Ambassador Applications <hello@mujoworld.com>",
        to: ["hello@mujoworld.com"],
        replyTo: parsed.email,
        subject: `[Ambassador] ${parsed.name} — ${parsed.whoYouAre}`.replace(/[\r\n]+/g, " "),
        text: [
          `Name:           ${parsed.name}`,
          `Email:          ${parsed.email}`,
          `State (US):     ${parsed.state}`,
          `US creator:     yes (ticked)`,
          `Platform:       ${parsed.platform}`,
          `Profile link:   ${parsed.profileLink}`,
          parsed.otherLinks ? `Other links:    ${parsed.otherLinks}` : null,
          `Who they are:   ${parsed.whoYouAre}`,
          `Audience:       ${parsed.audience}`,
          `Audience size:  ${parsed.audienceSize}`,
          parsed.engagement ? `Engagement:     ${parsed.engagement}` : null,
          `Uses Mujo:      ${parsed.usesMujo}`,
          "",
          "Why Mujo / what they'd share:",
          parsed.why,
          parsed.extra ? "" : null,
          parsed.extra ? "Anything else:" : null,
          parsed.extra ?? null,
        ]
          .filter((line) => line !== null)
          .join("\n"),
      });
    } catch (err) {
      console.error("[ambassador] Resend send failed", err);
    }
  }

  return Response.json({ ok: true });
}
