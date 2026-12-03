# RealtorOne 90-Day Reset

Client landing page for Dubai realtors. One public link, meant to be shared on WhatsApp.

https://anatomyofacloser-cyber.github.io/realtorone-90-day-reset/

The page offers a free 90-day diagnosis, a AED 299 commission audit credited toward a package, and founding packages (Foundation AED 2,000, Growth AED 3,000, Premium AED 5,000). Team plans are listed from AED 15,000. Founding prices run until 31 December 2026. Delivery starts 5 January 2027.

Targets of AED 50K, 100K, and 500K are goals a realtor chooses. They are not guaranteed commissions.

Every WhatsApp button reads its link from `docs/config.js`. The number there is a placeholder until it is replaced.

```js
var WHATSAPP_URL = "https://wa.me/000000000000";
```

Source files live in `docs/`. A push to `main` runs `.github/workflows/pages.yml`, which publishes that folder with GitHub Actions.
