# Study shared datasets

This repository publishes public static study content, separately from the application. Never add personal results or private/licensed material to a public repository.

## Development

Install Node.js 24 LTS and pnpm 11.25.0, then:
```sh
pnpm install --frozen-lockfile
pnpm create-dataset new-set "My Set"
pnpm validate
pnpm build
pnpm dev
```

Open http://localhost:4174/catalog.json. In the separate app's Settings, enter that URL for local testing. Discover → Refresh catalog → Download.

## Add/modify content

Each directory in datasets/ contains dataset.json and optional media/. The folder name and dataset id must agree. Version 1 starts a new set; increment version with any change, including images. Preserve card IDs unless the meaning materially changes. Sample networking and six illustrative flags are included.

Accepted types: PNG, JPEG, GIF, WebP. Each file ≤10 MB. Paths are relative and must exist. Avoid oversized photos and private or uncleared content. For formats and examples see the app's docs/DATASET_FORMAT.md.

## Publish

Create a public GitHub repository called study-datasets, push this directory, and configure Settings → Pages → Source → GitHub Actions. The supplied workflow validates and builds dist/ then deploys on main. The catalog URL is https://YOUR-USERNAME.github.io/study-datasets/catalog.json. Enter it in the app's Settings. For changes, publish to a feature branch, review PR, then merge. Data updates do not rebuild the app.

The publisher generates catalog.json and content-hashed paths. Do not hand-edit dist/ or the catalog. If a download straddles a publish, refresh catalog and retry; existing local content stays intact.
