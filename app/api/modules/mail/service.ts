import nodemailer from "nodemailer";

const port = Number(process.env.EMAIL_PORT || 587);

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "smtp.gmail.com",
  port,
  secure: port === 465,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function buildHtml(subject: string, message: string) {
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");
  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#09090b;font-family:Arial,Helvetica,sans-serif;color:#f4f4f5;">
    <div style="max-width:600px;margin:0 auto;padding:32px 20px;">
      <div style="border:1px solid #27272a;border-radius:16px;background:#111113;overflow:hidden;">
        <div style="padding:22px 26px;border-bottom:1px solid #27272a;background:#18181b;">
          <p style="margin:0;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#f59e0b;">Abhishek Dhiman</p>
          <h1 style="margin:8px 0 0;font-size:20px;line-height:1.35;color:#f4f4f5;">${safeSubject}</h1>
        </div>
        <div style="padding:26px;font-size:15px;line-height:1.7;color:#e4e4e7;">
          ${safeMessage}
        </div>
        <div style="padding:16px 26px;border-top:1px solid #27272a;font-size:12px;color:#a1a1aa;">
          Sent from the Abhishek Dhiman portfolio dashboard.
        </div>
      </div>
    </div>
  </body>
</html>`;
}

export async function sendMail({
  to,
  subject,
  text,
}: {
  to: string;
  subject: string;
  text: string;
}) {
  const fromAddress = process.env.EMAIL_USER;
  const configuredFrom = process.env.EMAIL_FROM?.trim();
  const from =
    configuredFrom && configuredFrom.includes("<")
      ? configuredFrom
      : configuredFrom && configuredFrom.includes("@")
        ? configuredFrom
        : `"${configuredFrom || "Abhishek Dhiman"}" <${fromAddress}>`;

  await transporter.sendMail({
    from,
    to,
    subject,
    text,
    html: buildHtml(subject, text),
  });
}