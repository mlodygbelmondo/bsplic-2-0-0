import { Resend } from "resend";
import { env } from "../common/env";

export class ResendClient {
  private readonly resend: Resend;

  constructor() {
    this.resend = new Resend(env.AUTH_RESEND_KEY);
  }

  async sendEmail(email: string, subject: string, text: string, html: string) {
    return this.resend.emails.send({
      to: email,
      from: env.AUTH_EMAIL_FROM,
      subject,
      text,
      html,
    });
  }

  async sendVerificationEmail(email: string, url: string) {
    const { host } = new URL(url);
    const subject = `Log in to ${host}`;
    const text = `Sign in to ${host}\n${url}\n\n`;
    const html = `<strong>Log in to ${host}</strong><br><br><a href="${url}">Log in</a>`;

    return this.sendEmail(email, subject, text, html);
  }
}

const resendClient = new ResendClient();
export default resendClient;
