import { env } from '../config/env.ts';

export interface EmailPayload {
  to: string;
  subject: string;
  text: string;
}

export interface EmailSendResult {
  delivered: boolean;
  provider: string;
  mode: 'live' | 'development-fallback';
}

export async function dispatchTransactionalEmail(
  payload: EmailPayload
): Promise<EmailSendResult> {
  if (env.emailProvider === 'resend' && env.emailApiKey) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.emailApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.emailFrom,
        to: [payload.to],
        subject: payload.subject,
        text: payload.text,
      }),
    });

    if (!res.ok) {
      throw new Error(`Email delivery failed via Resend (${res.status}).`);
    }
    return { delivered: true, provider: 'resend', mode: 'live' };
  }

  if (env.emailProvider === 'sendgrid' && env.emailApiKey) {
    const res = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.emailApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: payload.to }] }],
        from: { email: env.emailFrom },
        subject: payload.subject,
        content: [{ type: 'text/plain', value: payload.text }],
      }),
    });

    if (!res.ok) {
      throw new Error(`Email delivery failed via SendGrid (${res.status}).`);
    }
    return { delivered: true, provider: 'sendgrid', mode: 'live' };
  }

  // Development fallback when EMAIL_API_KEY is not configured
  return {
    delivered: true,
    provider: env.emailProvider || 'console',
    mode: 'development-fallback',
  };
}
