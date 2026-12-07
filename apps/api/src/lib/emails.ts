import { formatCents, INVITATION_TTL_DAYS } from "@gc/shared";

import type { OutgoingEmail } from "./mailer";

type InvitationEmailInput = {
  to: string;
  brandName: string;
  organizerName: string;
  campaignName: string;
  creatorCount: number;
  shareCents: number;
  link: string;
};

// Brand and campaign names are typed by users, so they are escaped before going into the HTML email.
const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

export function invitationEmail(input: InvitationEmailInput): OutgoingEmail {
  const creators = `${input.creatorCount} creator${input.creatorCount === 1 ? "" : "s"}`;
  const share = formatCents(input.shareCents);
  const subject = `${input.organizerName} invited you to a shared video campaign on Veel`;

  const lines = [
    `Hi ${input.brandName},`,
    `${input.organizerName} invited you to join “${input.campaignName}”, a grouped UGC campaign on Veel.`,
    `${creators} will make videos that feature both of your businesses. You split the creator fee.`,
    `Your share is ${share}. Nothing is charged now: you pay your share of each video when you approve it.`,
    `Open the invite to see the details and accept: ${input.link}`,
    `The link works for ${INVITATION_TTL_DAYS} days and only for ${input.to}.`,
  ];

  const safe = {
    brandName: escapeHtml(input.brandName),
    organizerName: escapeHtml(input.organizerName),
    campaignName: escapeHtml(input.campaignName),
    link: escapeHtml(input.link),
    to: escapeHtml(input.to),
  };

  // Email clients ignore stylesheets, so this one place uses inline styles.
  const html = `<!doctype html>
<html><body style="margin:0;padding:24px;font-family:Arial,sans-serif;line-height:1.5">
  <p>Hi ${safe.brandName},</p>
  <p><b>${safe.organizerName}</b> invited you to join <b>“${safe.campaignName}”</b>, a grouped UGC campaign on Veel.</p>
  <p>${creators} will make videos that feature both of your businesses. You split the creator fee.</p>
  <p>Your share is <b>${share}</b>. Nothing is charged now: you pay your share of each video when you approve it.</p>
  <p><a href="${safe.link}" style="display:inline-block;padding:12px 20px;border-radius:999px;background:#3b1cf5;color:#ffffff;text-decoration:none">View invitation</a></p>
  <p style="font-size:12px">The link works for ${INVITATION_TTL_DAYS} days and only for ${safe.to}.</p>
</body></html>`;

  return { to: input.to, subject, html, text: lines.join("\n\n") };
}
