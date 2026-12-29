# Maison: setup

1. Install Node.js (current LTS) from nodejs.org.
2. Unzip, open a terminal in the `maison` folder, run `npm install`.
3. Copy `.env.example` to `.env` and set VITE_ADMIN_PIN.
4. Run `npm run dev` and open http://localhost:5173.
5. Put your campaign video at `public/hero.mp4` and a still at `public/hero.jpg`.

## Payments (Paystack)
Create a Paystack account, copy the TEST public key into VITE_PAYSTACK_KEY, restart. Without a key, payment is simulated.

## Staff emails (EmailJS)
Create an EmailJS service and template. Set the template's To field to {{to_email}} and use {{staff}} {{client}} {{phone}} {{service}} {{when}} {{price}} {{note}} {{photo}} {{reference}}.
Put the service ID, template ID and public key in .env. Add each staff member's email in Admin.

## Before taking real customers
This is a working prototype. Data lives in one browser, so staff and customers on other devices don't share it. You need:
- a database, file storage and real logins (e.g. Supabase), with admin rights checked on the server
- server-side Paystack verification of amount and reference before a booking is confirmed
- emails sent from the server, with the reference photo
- a privacy notice (POPIA)
The admin PIN and the price are visible or editable in the browser, so they are not secure.
