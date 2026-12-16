# Portfolio Responsive Complete
portfolio-main/
│
├── assets/
│   ├── css/
│   │   └── styles.css
│   ├── img/
│   ├── js/
│   │   └── main.js
│   └── pdfs/           # Store all your documents here
│       ├── ed.docx
│       ├── ed.pdf
│       └── ...
│
├── webpages/
│   ├── webpage_1/
│   │   └── index.html
│   ├── webpage_2/
│   │   └── index.html
│   └── ...             # Continue for all subpages
│
├── index.html
└── README.md

## Daily page views

The footer displays a site-wide count of page loads for the current UTC day. The static portfolio calls a Cloudflare Worker backed by a Durable Object, so no private API key is exposed in the browser.

The deployed endpoint is `https://portfolio-daily-views.shescareer.workers.dev/api/daily-views`. Allowed origins are `https://sheena-2002.github.io`, `http://localhost:5500`, and `http://127.0.0.1:5500`; update `daily-view-counter/wrangler.jsonc` if your development origin differs.

To redeploy, sign in with `npx wrangler login` and run `npx wrangler deploy` from `daily-view-counter/`. The counter increments once per page load and uses UTC dates. The footer shows a dash until the endpoint is configured and an unavailable message if the request fails.

