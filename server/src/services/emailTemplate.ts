import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import type { MailImage } from "./mail.js";

const logoPath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../client/public/logo/Anugrah logo.png"
);

export async function officialLogo(): Promise<MailImage | null> {
  try {
    const content = await fs.readFile(logoPath);
    return { cid: "logo.png", filename: "logo.png", content, contentType: "image/png" };
  } catch {
    return null;
  }
}

export async function brandedEmail(input: {
  heading: string;
  paragraphs: string[];
  ctaLabel: string;
  ctaUrl: string;
  footnote: string;
}) {
  const logo = await officialLogo();
  const logoHtml = logo
    ? `<img src="cid:${logo.cid}" alt="Anugrah Ministries" width="168" style="display:block;height:auto;border:0;" />`
    : `<p style="margin:0;font-size:18px;font-weight:700;color:#221E20;">Anugrah Ministries</p>`;
  const paragraphs = input.paragraphs
    .map(
      (line) =>
        `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#221E20;">${line}</p>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#FFF8EA;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FFF8EA;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFDF8;border:1px solid #F1C984;border-radius:24px;">
          <tr>
            <td style="padding:32px 32px 8px;">${logoHtml}</td>
          </tr>
          <tr>
            <td style="padding:8px 32px 0;">
              <h1 style="margin:16px 0;font-family:Arial,sans-serif;font-size:24px;line-height:1.3;color:#221E20;">${input.heading}</h1>
              ${paragraphs}
              <p style="margin:24px 0;">
                <a href="${input.ctaUrl}" style="display:inline-block;background:#ED1D24;color:#ffffff;text-decoration:none;font-family:Arial,sans-serif;font-weight:700;font-size:15px;padding:14px 28px;border-radius:999px;">${input.ctaLabel}</a>
              </p>
              <p style="margin:0 0 8px;font-size:13px;line-height:1.5;color:#725B45;">${input.footnote}</p>
              <p style="margin:0 0 28px;font-size:12px;line-height:1.5;color:#725B45;word-break:break-all;">${input.ctaUrl}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { html, images: logo ? [logo] : [] };
}
