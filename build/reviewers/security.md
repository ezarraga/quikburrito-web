# Reviewer: Security & privacy

Run for anything touching forms, customer data, accounts, payments, or APIs.

- [ ] No secrets or API keys in the code; they come from env vars.
- [ ] User input is validated on the server, not only in the browser.
- [ ] Payments go through the payment provider; we never store card numbers.
- [ ] Customer data (name, phone, address) is only collected if needed and isn't logged.
- [ ] Auth-protected pages and APIs actually check auth.
- [ ] Dependencies added are well-known and maintained.
