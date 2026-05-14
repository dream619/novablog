# Release Deploy Flow

## Local

1. Build the production artifact:
   `npm run release:build`
2. Publish the artifact to the `deploy` branch:
   `npm run release:publish`

## Server

Run the deploy script:

```bash
bash /www/wwwroot/next-blog-deploy/scripts/server/deploy-release.sh
```

Recommended first run:

```bash
curl -L https://raw.githubusercontent.com/dream619/novablog/deploy/scripts/server/deploy-release.sh -o /root/deploy-release.sh
bash /root/deploy-release.sh
```

## What gets preserved

- `.env.local`
- `data/`
- `public/files/`
- `public/uploads/`
- `node_modules/` when `package-lock.json` has not changed
