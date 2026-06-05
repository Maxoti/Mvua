const RESEND_API_KEY = process.env.RESEND_API_KEY!;

export async function sendAlertEmail({
  to,
  alertLabel,
  location,
  description,
  currentValue,
  unit,
}: {
  to: string;
  alertLabel: string;
  location: string;
  description: string;
  currentValue: number;
  unit: string;
}) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Mvua Alerts <onboarding@resend.dev>",
      to: [to],
      subject: ` Mvua Alert: ${alertLabel} in ${location}`,
      html: `
        <!DOCTYPE html>
        <html>
          <body style="font-family: sans-serif; background: #0f172a; color: #e2e8f0; padding: 40px;">
            <div style="max-width: 500px; margin: 0 auto; background: #1e293b; border-radius: 16px; padding: 32px; border: 1px solid #334155;">
              
              <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 24px;">
                <div style="background: #3b82f6; border-radius: 10px; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; font-size: 20px;">
                  🌧️
                </div>
                <div>
                  <h1 style="margin: 0; font-size: 20px; color: #f1f5f9;">Mvua</h1>
                  <p style="margin: 0; font-size: 12px; color: #64748b;">Hali ya Hewa • Weather Intelligence</p>
                </div>
              </div>

              <div style="background: #dc2626; border-radius: 10px; padding: 16px; margin-bottom: 24px;">
                <p style="margin: 0; font-size: 12px; color: #fca5a5; text-transform: uppercase; letter-spacing: 1px;">⚠️ Alert Triggered</p>
                <h2 style="margin: 8px 0 0; font-size: 22px; color: #fff;">${alertLabel}</h2>
              </div>

              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #334155; color: #94a3b8; font-size: 14px;">📍 Location</td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #334155; font-size: 14px; text-align: right;">${location}</td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #334155; color: #94a3b8; font-size: 14px;"> Condition</td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #334155; font-size: 14px; text-align: right;">${description}</td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; color: #94a3b8; font-size: 14px;">🌡️ Current Value</td>
                  <td style="padding: 12px 0; font-size: 14px; text-align: right; color: #f87171; font-weight: bold;">${currentValue}${unit}</td>
                </tr>
              </table>

              <div style="margin-top: 24px; padding: 16px; background: #0f172a; border-radius: 10px;">
                <p style="margin: 0; font-size: 12px; color: #475569; text-align: center;">
                  Powered by WeatherAI • Made in Kenya 🇰🇪
                </p>
              </div>
            </div>
          </body>
        </html>
      `,
    }),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(`Resend error: ${JSON.stringify(error)}`);
  }

  return res.json();
}