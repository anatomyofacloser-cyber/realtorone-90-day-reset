# RealtorOne 90-Day Reset

Landing page for Dubai realtors and team leaders. Share one link on WhatsApp. The page walks someone from a free diagnosis to a call or the AED 299 audit, then to a founding package.

https://anatomyofacloser-cyber.github.io/realtorone-90-day-reset/

Targets of AED 50K, 100K, and 500K are goals a realtor chooses. They are not guaranteed commissions.

## Links

Every WhatsApp button uses `WHATSAPP_NUMBER` in `docs/config.js` (`918220099055`).

Strategy calls and 20-minute team pitches are confirmed on WhatsApp. They happen in the fixed Google Meet room in `MEET_URL`. `CALENDAR_URL` stays empty unless a scheduling page is added later.

There are no payment URLs on the site. Reserve buttons open WhatsApp and ask for a payment link, which is sent personally.

## Deep links

- https://anatomyofacloser-cyber.github.io/realtorone-90-day-reset/
- https://anatomyofacloser-cyber.github.io/realtorone-90-day-reset/?step=outcomes
- https://anatomyofacloser-cyber.github.io/realtorone-90-day-reset/?step=audit
- https://anatomyofacloser-cyber.github.io/realtorone-90-day-reset/?step=packages
- https://anatomyofacloser-cyber.github.io/realtorone-90-day-reset/?track=team

Source files live in `docs/`. A push to `main` runs `.github/workflows/pages.yml`, which publishes that folder with GitHub Actions.
