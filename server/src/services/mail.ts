import nodemailer from "nodemailer";

export type MailAttachment = {
  filename: string;
  content: Buffer;
  contentType?: string;
};

export type MailImage = {
  cid: string;
  filename: string;
  content: Buffer;
  contentType: string;
};

function mailjetConfigured() {
  return Boolean(process.env.MAILJET_API_KEY?.trim() && process.env.MAILJET_SECRET_KEY?.trim());
}

function mailgunConfigured() {
  return Boolean(process.env.MAILGUN_API_KEY?.trim() && process.env.MAILGUN_DOMAIN?.trim());
}

function smtpConfigured() {
  return Boolean(process.env.SMTP_HOST?.trim() && process.env.SMTP_FROM?.trim());
}

export function mailConfigured() {
  return mailjetConfigured() || mailgunConfigured() || smtpConfigured();
}

function fromAddress() {
  return (
    process.env.MAILJET_FROM?.trim() ||
    process.env.SMTP_FROM?.trim() ||
    process.env.MAILGUN_FROM?.trim() ||
    (process.env.MAILGUN_DOMAIN ? `noreply@${process.env.MAILGUN_DOMAIN}` : "")
  );
}

function parseFrom(raw: string) {
  const match = raw.match(/^\s*"?([^"<]*)"?\s*<([^>]+)>\s*$/);
  if (match) return { name: match[1].trim() || "Anugrah Ministries", email: match[2].trim() };
  return { name: "Anugrah Ministries", email: raw.trim() };
}

function missingConfigError() {
  if (process.env.MAILJET_API_KEY?.trim() && !process.env.MAILJET_SECRET_KEY?.trim()) {
    return "Mailjet needs MAILJET_SECRET_KEY and MAILJET_FROM (a verified sender) in .env.";
  }
  if (!process.env.MAILJET_API_KEY?.trim() && process.env.MAILGUN_API_KEY?.trim()) {
    return "This app sends through Mailjet. Add MAILJET_API_KEY, MAILJET_SECRET_KEY, and MAILJET_FROM. The Mailgun API key is a different service and is not used for Mailjet.";
  }
  if (process.env.MAILGUN_API_KEY?.trim() && !process.env.MAILGUN_DOMAIN?.trim()) {
    return "Mailgun needs MAILGUN_DOMAIN and a from address (SMTP_FROM or MAILGUN_FROM) in .env.";
  }
  return "Email is not configured. Set MAILJET_API_KEY, MAILJET_SECRET_KEY, and MAILJET_FROM. Mailjet SMTP also works with SMTP_HOST=in-v3.mailjet.com, SMTP_USER as the API key, and SMTP_PASS as the secret.";
}

async function sendViaMailjet(
  to: string,
  subject: string,
  html: string,
  attachment?: MailAttachment,
  images: MailImage[] = []
) {
  const from = fromAddress();
  if (!from) throw new Error("Set MAILJET_FROM or SMTP_FROM to a verified Mailjet sender.");
  const sender = parseFrom(from);
  const key = process.env.MAILJET_API_KEY!.trim();
  const secret = process.env.MAILJET_SECRET_KEY!.trim();
  const message: Record<string, unknown> = {
    From: { Email: sender.email, Name: sender.name },
    To: [{ Email: to }],
    Subject: subject,
    HTMLPart: html,
  };
  if (attachment) {
    message.Attachments = [
      {
        ContentType: attachment.contentType || "application/pdf",
        Filename: attachment.filename,
        Base64Content: attachment.content.toString("base64"),
      },
    ];
  }
  if (images.length) {
    message.InlinedAttachments = images.map((image) => ({
      ContentType: image.contentType,
      Filename: image.filename,
      ContentID: image.cid,
      Base64Content: image.content.toString("base64"),
    }));
  }
  const res = await fetch("https://api.mailjet.com/v3.1/send", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ Messages: [message] }),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(text || `Mailjet error ${res.status}`);
  try {
    const data = JSON.parse(text) as { Messages?: Array<{ Status?: string; Errors?: Array<{ ErrorMessage?: string }> }> };
    const first = data.Messages?.[0];
    if (first?.Status === "error") {
      throw new Error(first.Errors?.map((e) => e.ErrorMessage).filter(Boolean).join("; ") || "Mailjet rejected the message");
    }
  } catch (err) {
    if (err instanceof SyntaxError) return;
    throw err;
  }
}

async function sendViaMailgun(
  to: string,
  subject: string,
  html: string,
  attachment?: MailAttachment,
  images: MailImage[] = []
) {
  const domain = process.env.MAILGUN_DOMAIN!.trim();
  const key = process.env.MAILGUN_API_KEY!.trim();
  const host = process.env.MAILGUN_REGION === "eu" ? "api.eu.mailgun.net" : "api.mailgun.net";
  const from = fromAddress();
  if (!from) throw new Error("Set SMTP_FROM (or MAILGUN_FROM) to a verified Mailgun sender.");

  const form = new FormData();
  form.append("from", from);
  form.append("to", to);
  form.append("subject", subject);
  form.append("html", html);
  if (attachment) {
    form.append(
      "attachment",
      new Blob([new Uint8Array(attachment.content)], { type: attachment.contentType || "application/pdf" }),
      attachment.filename
    );
  }
  for (const image of images) {
    form.append("inline", new Blob([new Uint8Array(image.content)], { type: image.contentType }), image.filename);
  }
  const res = await fetch(`https://${host}/v3/${domain}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`api:${key}`).toString("base64")}`,
    },
    body: form,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Mailgun error ${res.status}`);
  }
}

async function sendViaSmtp(
  to: string,
  subject: string,
  html: string,
  attachment?: MailAttachment,
  images: MailImage[] = []
) {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth:
      process.env.SMTP_USER && process.env.SMTP_PASS
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
  });
  await transporter.sendMail({
    from: fromAddress(),
    to,
    subject,
    html,
    attachments: [
      ...(attachment
        ? [{ filename: attachment.filename, content: attachment.content, contentType: attachment.contentType }]
        : []),
      ...images.map((image) => ({
        filename: image.filename,
        content: image.content,
        contentType: image.contentType,
        cid: image.cid,
      })),
    ],
  });
}

export async function sendMail(
  to: string,
  subject: string,
  html: string,
  attachment?: MailAttachment,
  images: MailImage[] = []
) {
  if (mailjetConfigured()) {
    await sendViaMailjet(to, subject, html, attachment, images);
    return;
  }
  if (mailgunConfigured()) {
    await sendViaMailgun(to, subject, html, attachment, images);
    return;
  }
  if (smtpConfigured()) {
    await sendViaSmtp(to, subject, html, attachment, images);
    return;
  }
  throw new Error(missingConfigError());
}
