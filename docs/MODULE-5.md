# Module 5 · Secure Course Studio

## Run locally

Use the [assignment's mock API](https://github.com/vunt286/reactjs-learning-backend-api).
In a separate directory, clone the backend. Apply the included patch (it
targets backend commit `0cae1e3`) so the published-course deletion rule also
applies to admins. Replace the patch path with the absolute path in this repo:

```sh
git checkout 0cae1e3
git apply /path/to/React/patches/module-5-backend.patch
npm ci
npm test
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

## Authorization verification

Frontend guards hide unavailable controls and display 403/404 pages without
redirecting. The API independently authorizes every request.

With the patched backend running, run:

```sh
E2E_REAL_API=1 npm run test:e2e
```

The backend-authorization proof test temporarily substitutes an instructor
role in the browser's first `/me` response to make the frontend create check
pass, while the backend session still belongs to `student@demo.com`. The
actual create action returns `403 FORBIDDEN`, the UI shows a notification,
the next real `/me` restores the student role, and the session stays signed
in. No bypass is included in the application.

The same test also passed in a local run with the actual frontend
`course:create` check temporarily disabled and the `/me` response unmodified.
The frontend check was restored before committing.

The backend patch's regression test checks that even an admin gets
`403 COURSE_PUBLISHED` when deleting a published course.
