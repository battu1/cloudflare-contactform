# Resend contact form — Cloudflare Pages + Pages Functions

This project has a static frontend at the repository root and a backend endpoint in `functions/api/contact.js`. Cloudflare Pages maps that function to `/api/contact`.

## Project structure

```text
contact-form/
├── index.html
├── style.css
├── script.js
├── functions/
│   └── api/
│       └── contact.js
└── README.md
```

## 1. Configure Resend

1. Sign in to Resend and verify a domain you control.
2. Add the DNS records Resend asks you to publish.
3. Choose a sender address on that verified domain, such as `Website Contact <contact@yourdomain.com>`.

## 2. Deploy with Cloudflare Pages

1. In Cloudflare Dashboard, open **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select this GitHub repository.
3. Choose **None** for the framework preset and leave the build command empty for this plain HTML project.
4. Keep the Functions directory at the repository root, alongside `index.html`; do not move it into a separate output folder.
5. Deploy.

## 3. Configure environment variables

In the Cloudflare Pages project settings, add these for the Production environment:

- `CONTACT_TO`: inbox that receives contact messages.
- `FROM_EMAIL`: sender address on your verified Resend domain.
- `RESEND_API_KEY`: add this as an encrypted secret, never as a public variable.

Add Preview values only if you want preview deployments to send email. Redeploy if Cloudflare requires it after changing settings.

## 4. Test

1. Open the deployed Pages URL.
2. Submit a test message using an email address you can access.
3. Check the receiving inbox and Resend email logs.
4. If it fails, inspect Cloudflare Pages Function logs.

## Security notes

- Never put `RESEND_API_KEY` in `index.html`, `script.js`, or any browser-visible file.
- The sender address must belong to a domain verified in Resend. The visitor's email is used as `reply_to`.
- Before public production use, add Cloudflare Turnstile or rate limiting, stronger abuse controls, and a privacy notice. Browser validation and a honeypot alone are not sufficient anti-spam protection.