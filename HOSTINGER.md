# Hostinger deployment

Advanced > Git serves repository files directly. The source `index.html`
loads `/src/main.tsx`, which a static server cannot compile. This causes the
`text/plain` module MIME error and a blank page. Changing MIME types does not
compile TypeScript or JSX. Deploy the Vite build instead.

## Automatic deployment: one-time setup

1. Commit and push these changes to GitHub's `main` branch.
2. In GitHub > Actions, wait for **Build website for Hostinger** to succeed.
   It builds the site and creates a `hostinger` branch containing only the
   contents of `dist/`, including icons and `.htaccess`. If repository policy
   blocks the push, allow this workflow write access to repository contents
   and permission to update that branch.
3. Back up the existing hosting files. In Hostinger > your website >
   Advanced > Git, change the deployment branch from `main` to **`hostinger`**.
   If the panel cannot edit the branch, disconnect and reconnect the same
   repository with that branch. Set the destination to **`public_html`**.
4. Deploy and enable automatic deployment for the selected branch. For older
   panels that provide a webhook URL, configure the auto-deployment webhook
   in GitHub as instructed by the panel.
5. Clear Hostinger's website cache and hard-refresh the browser.

Keep editing and pushing source to `main`. GitHub builds it, updates
`hostinger`, and Hostinger deploys that branch. Do not edit `hostinger`
manually. Build failures leave it unchanged. The workflow preserves branch
history so Hostinger can pull updates without a forced reset.

If updates do not trigger Hostinger, check its auto-deployment settings and
webhook delivery. Use its manual Deploy button to verify the built branch.

Preserve the separately deployed `public_html/aio_back` Laravel backend and
its configuration when changing the connection. This workflow publishes
only the frontend; it does not publish or back up the backend.

## Immediate manual repair

Pause the current source-branch auto-deployment, so it cannot overwrite the
repair. Run `npm run build` (`npm.cmd run build` on Windows PowerShell).
Upload the **contents** of `dist/` into `public_html/`, including the hidden
`.htaccess`. The result must be `public_html/index.html` and
`public_html/assets/`, rather than `public_html/dist/index.html`.
Preserve `aio_back/`. Clear hosting cache and hard-refresh the browser.

## Configuration and verification

`.env.production` sets the public API URL to `/aio_back/public/api`. Change
it and rebuild if your Laravel API location differs. Never put secrets in
`VITE_*` variables; Vite embeds them in browser code.

`public/.htaccess` is copied into `dist/`. It redirects to
`https://aioclothing.site`, preserves `/aio_back`, and serves React Router
routes through `index.html`.

After deployment, page source should reference `/assets/*.js`, with no
`/src/main.tsx`. Check `/favicon.svg`, `/apple-touch-icon.png`, a direct
visit to `/about`, and an API request.

[Hostinger Git integration documentation](https://www.hostinger.com/support/1583302-how-to-deploy-a-git-repository-in-hostinger/)
