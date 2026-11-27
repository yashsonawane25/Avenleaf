# AVENLEAF — Production Launch Checklist

> **Current Status**: Pre-Build / Deferred Activation Gate (`AVENLEAF_SALES_ENABLED=false`). Do NOT enable live sales or production deployments until every gate below passes with owner sign-off.

- [ ] **Core Application Verified**: All 54+ routes functional, `npm run check:all` green, production `npm run build` green, full Playwright & RLS security suite passing.
- [ ] **Authorized Content & Assets**: Owner-supplied licensed book covers, sample previews, and master PDFs uploaded cleanly via Admin Studio; zero development placeholders in public catalog.
- [ ] **Razorpay Live Activation (Postponed)**: Merchant KYC complete; live `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` configured in hosting secret store; test-mode transactions + live ₹1 smoke check + webhook reconciliation verified.
- [ ] **Gmail OAuth Activation (Postponed)**: Authorized Google Cloud OAuth consent screen & least-privilege `gmail.send` token connected in Admin Studio (`TestEmailAdapter` replaced); SPF/DKIM/DMARC verified; Supabase Auth SMTP configured cleanly.
- [ ] **Supabase Production Hardening**: Dedicated production Supabase project provisioned (or approved promotion), PITR & daily automated backups enabled, MFA required for all admin accounts, Supabase security/performance advisors clear (`0` errors).
- [ ] **Hosting, Cloudflare & Monitoring (Postponed)**: Production Next.js host + Cloudflare DNS/TLS/WAF + Sentry error tracking configured cleanly; strict CSP/HSTS headers verified.
- [ ] **Legal & Merchant Compliance**: Privacy Policy, Terms & Conditions, Refund Policy, and Digital License Policy reviewed and published by owner; `AVENLEAF_SALES_ENABLED=true` explicitly approved.
