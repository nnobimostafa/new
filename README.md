# Barcode Label Generator (EXE-ready)

This project wraps a React barcode label generator in Electron so you can build a Windows `.exe`.

## Run locally

```bash
npm install
npm run dev
```

## Build Windows EXE

```bash
npm install
npm run dist
```

The portable executable will be generated in `release/`.

## Notes

- The app currently loads JsBarcode from CDN at runtime.
- For fully offline deployments, install `jsbarcode` and import it directly in `src/App.jsx`.
