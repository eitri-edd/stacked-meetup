# GitHub Pages deployment

| URL | Content source |
| --- | --- |
| https://eitri-edd.github.io/stacked-meetup/ | Latest `main` |
| https://eitri-edd.github.io/stacked-meetup/dev/ | Latest `dev` |

Both versions are uploaded as a single GitHub Pages artifact. The production
site is copied byte-for-byte from the tracked `main` files (excluding CI/test
files); the preview is separately copied into `dev/`. The original static
assets, data and Markdown reports do not need any changes to work at either
base path. The root `dev/` path is reserved for the preview.

## One-time Pages configuration

In **Settings → Pages → Build and deployment**, select **GitHub Actions**
as the source. Keep the existing `github-pages` environment's default-branch
deployment protection (if configured). No new secrets or PATs are needed.

Then open **Actions → Publish STACK Pages → Run workflow**, select `main`,
and run it to bootstrap the first combined deployment. The current branch
based site is not replaced until a Pages deployment succeeds.

## Automatic refresh

- A push to `main` triggers **Publish STACK Pages** directly.
- A push to `dev` triggers **STACK dev preview changed**, which has no write
  permissions and does not execute dev code. The successful signal triggers
  **Publish STACK Pages** from the default branch.
- The deploy workflow always checks out both branches and reconstructs the
  entire artifact. Concurrency is serialized and production/development files
  cannot replace each other. The privileged deploy job never executes dev code.
- Use **Run workflow** on `main` to redeploy manually.

For a local dry run, use two clean Git checkouts and a new output directory:

```sh
python3 path-to-main/.github/scripts/build-pages.py path-to-main path-to-dev _site
python3 -m http.server 8000 --directory _site
```

Verify the root and `/dev/` links and static assets before publishing. Note
that the preview shares the production site's origin, so it should only
contain trusted public content. If rollback is required, switch Pages back to
**Deploy from a branch → main → / (root)**.
