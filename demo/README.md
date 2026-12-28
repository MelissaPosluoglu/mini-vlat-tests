# Public portfolio demo

This is a separate, browser-only demonstration of the four research conditions.
It uses four original illustrative tasks rather than the Mini-VLAT research
instrument. The example charts contain fictional data and are not validated
assessment items.

The build script copies only the required application files; it replaces the
original question set and API access in the generated output. The Docker,
FastAPI and MongoDB workflow is unchanged. The demo has no network API and no
shared database. Session data is scoped to the current browser tab. Participant
identifiers are generated as demo-* aliases. Submitted demographics and free
text are replaced with example values. Use fictional responses only.

## Build locally

From the repository root, choose a fresh output directory:

```bash
python scripts/build_demo.py --output demo-preview
python -m http.server 8091 --directory demo-preview
```

Open http://localhost:8091 in a browser. Do not commit the generated preview
directory. To test the adapter:

```bash
node scripts/demo_smoke_test.cjs
```

GitHub Actions builds and publishes the generated site from the main branch
when GitHub Pages is configured to use GitHub Actions as its source.
