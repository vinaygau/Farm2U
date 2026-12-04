# React + TypeScript + Vite

## All India Mandi price dashboard

The Mandi tab uses Agmarknet reports through the Dharun India API. The browser calls the same-origin Vercel Function at `/api/mandi`; it does not contact the data provider directly. The function exposes:

- `/api/mandi` for the latest all-India data. The first upstream request intentionally has no `state` filter. If the provider returns its 1,000-row limit, the function fans out across the 28 states and 8 union territories and reports any partitions that still hit the limit.
- `/api/mandi?state=Karnataka` for a selected state/UT.
- `/api/mandi?mode=commodities` for source-reported commodity options.
- `/api/mandi?state=Karnataka&commodity=Tomato&date=YYYY-MM-DD` for a dated historical report.

The Vercel CDN caches successful GET responses for three hours and can serve a stale cached result if a refresh fails. This is an edge response cache, not a database; a durable database cache would need a server-side Supabase service credential and a cache table/policy. None is assumed or exposed to the browser here. Vercel Hobby cron jobs are limited to daily schedules, so the project does not install a three-hour Cron Job that would make a Hobby deployment fail. The upstream data source itself checks for updates every three hours.

Prices remain in the provider's reported ₹/quintal unit, with the UI calculating ₹/kg as `₹/quintal ÷ 100`. Missing reports and source-limit saturation are shown explicitly; no sample or generated mandi prices are included.

For Vercel, keep the project root directory pointed at `frontend` (the directory containing this `package.json`, `api/`, and `vercel.json`). The Mandi endpoint needs no client API key or additional environment variables.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

