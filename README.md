# musteri-portali
Müşteri gönderi formu portalı


## Portal cache policy

The entry page versions its local CSS and JavaScript URLs to invalidate older cached copies. Account-status GET requests and the onboarding HTML fetch use `cache: 'no-store'`.

For future deployments without manual browser refreshes, configure the Coolify static web server once to return `Cache-Control: no-store` for HTML (including / and onboarding-form.html), JS/MJS and CSS responses. Remove conflicting long-lived `expires` and Cache-Control rules for those file types; retain the existing routing, MIME types and image cache settings. The exact configuration must be based on the application's current Nginx configuration. Save and redeploy; restarting alone is insufficient. Verify the headers on normal requests to /, /index.html, /assets/js/script.js and /assets/css/style.css in the browser Network panel. An already-cached old document may need one final hard refresh; subsequent deployments should not require it if these headers are served correctly.

Run regression tests with `node --test tests/late-polling.test.cjs`.
