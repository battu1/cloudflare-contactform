export async function onRequestPost({ request, env }) {
  if (!env.RESEND_API_KEY || !env.CONTACT_TO || !env.FROM_EMAIL) {
    return Response.json({ error: "Server email configuration is incomplete." }, { status: 500 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  // Simple honeypot: quietly accept bot submissions without sending mail.
  if (body.website) return Response.json({ ok: true });

  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  const subject = String(body.subject || "").trim().replace(/[\\r\\n]+/g, " ");
  const message = String(body.message || "").trim();

  if (
    name.length < 2 || name.length > 100 ||
    !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email) || email.length > 254 ||
    subject.length < 2 || subject.length > 150 ||
    message.length < 10 || message.length > 5000
  ) {
    return Response.json({ error: "Please check the form fields and try again." }, { status: 400 });
  }

  try {
    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: env.FROM_EMAIL,
        to: [env.CONTACT_TO],
        reply_to: email,
        subject: `Contact form: ${subject}`,
        text: `New contact form submission\\n\\nName: ${name}\\nEmail: ${email}\\nSubject: ${subject}\\n\\nMessage:\\n${message}`
      })
    });

    const result = await resendResponse.json().catch(() => ({}));
    if (!resendResponse.ok) {
      console.error("Resend API error", resendResponse.status, result);
      return Response.json({ error: "Email provider could not send the message. Please try again later." }, { status: 502 });
    }

    return Response.json({ ok: true, id: result.id });
  } catch (error) {
    console.error("Resend request failed", error);
    return Response.json({ error: "Email service is temporarily unavailable." }, { status: 502 });
  }
}