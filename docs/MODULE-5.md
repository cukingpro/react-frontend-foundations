# Module 5 · Secure Course Studio

## Run locally

Use the [assignment's mock API](https://github.com/vunt286/reactjs-learning-backend-api).
In a separate directory, clone the backend and run `npm ci` and `npm start`.
Allow the frontend's exact origin in the backend:

```sh
CORS_ORIGINS=http://127.0.0.1:5173,http://127.0.0.1:4173 npm start
```

In this repo, run `npm ci` and `npm run dev`, then open the printed URL.
Vite proxies `/dashboard-api` to `http://127.0.0.1:3000` and maps the
refresh cookie path to the proxy's auth path. In production, configure an
equivalent reverse proxy (and an SPA fallback for deep links) or set
`VITE_DASHBOARD_API_URL` to the API origin with credentialed CORS.

Demo accounts: `admin@demo.com`, `teacher1@demo.com`, `teacher2@demo.com`,
and `student@demo.com`. All use `Password123!`. The mock API resets its data
and sessions when restarted.

## Session security

The backend stores sessions in memory and issues a short-lived access cookie
and a rotating refresh cookie. Both are HttpOnly; the app does not store
credentials or tokens in Web Storage. The logout signal in local storage is
only a random marker. XSS cannot directly read the cookies, but injected
scripts could still read page/API data and make requests as the signed-in
user. In production, use HTTPS with Secure cookies, same-site deployment
where possible, explicit CSRF protections and a restrictive CSP. Use a
durable session store with server-side rotation/revocation and disable demo
accounts/debug routes.
