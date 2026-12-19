---
description: "Use when creating or packaging a new Electron project with React, Vite, TypeScript, npm, and electron-builder."
applyTo: "**/{package.json,*.config.{js,ts},tsconfig*.json,src/electron/**/*.ts,src/ui/**/*.{ts,tsx,css},electron-builder.json}"
---

# Electron + React + Vite Setup

Use this structure when creating a new desktop application unless the user requests a different framework or architecture.

## Project structure

```text
package.json
vite.config.ts
electron-builder.json
src/
  electron/
    main.ts
    utils.ts
    tsconfig.json
  ui/
    main.tsx
    App.tsx
    App.css
    index.css
```

## Package and dependencies

- Separate the React renderer and Electron main process.
- Exclude `src/electron` from the renderer TypeScript configuration.
- Include `react`, `react-dom`, `electron`, `electron-builder`, `typescript`, `vite`, `@vitejs/plugin-react`, `cross-env`, `npm-run-all`, and ESLint dependencies as appropriate.
- Set a real npm package name, `private: true`, `main: "dist-electron/main.js"`, and `type: "module"`.
- Add useful metadata: `description`, `author`, and `license`.
- Set `desktopName` for Linux when desired to avoid window-association warnings.

Use scripts such as:

```json
{
  "dev": "npm-run-all --parallel dev:react dev:electron",
  "dev:react": "vite",
  "dev:electron": "npm run transpile:electron && cross-env NODE_ENV=development electron .",
  "build": "tsc -b && vite build",
  "transpile:electron": "tsc --project src/electron/tsconfig.json",
  "dist:mac": "npm run transpile:electron && npm run build && electron-builder --mac --arm64",
  "dist:win": "npm run transpile:electron && npm run build && electron-builder --win --x64",
  "dist:linux": "npm run transpile:electron && npm run build && electron-builder --linux --x64"
}
```

Use `&&` in `dev:electron` instead of `;` so Electron does not start after a failed TypeScript build.

## TypeScript

- Main-process config: `target: "esnext"`, `module: "nodenext"`, strict mode enabled, `outDir: "../../dist-electron"`, and `src/electron/tsconfig.json`.
- Renderer config: Vite/browser module resolution, `noEmit: true`, React JSX support, and exclude `src/electron`.
- Use NodeNext-compatible `.js` extensions in main-process relative imports, for example `import { isDev } from "./utils.js"`.
- Do not place unused demo declarations in production code.

## Vite

- Set `base: "./"` so generated asset URLs work in `file://` production builds.
- Set `build.outDir` to `dist-react`.
- Use a fixed development port such as `5123` with `strictPort: true`.
- Keep the React devtools plugin limited to development mode when appropriate.

## Electron main process

- In development, load the Vite URL.
- In production, load `dist-react/index.html` using `app.getAppPath()` and `path.join()`.
- Create the window only after Electron is ready.
- Use secure defaults: `nodeIntegration: false`, `contextIsolation: true`, `sandbox: true` where supported.
- Use a preload script for deliberately exposed APIs instead of enabling Node integration in the renderer.
- Use `app.whenReady()` or the ready event, and handle application lifecycle/window activation consistently.

## electron-builder

- Set a stable reverse-DNS `appId`, for example `com.example.application`.
- Package exactly the lowercase output directories: `dist-electron` and `dist-react`.
- Verify directory names case-sensitively on Linux.
- Use the correct `target` property in every platform section. Never reuse a misspelled property such as `targer`.
- The Linux target, category, and icon may be configured explicitly.
- Supply actual platform icon files rather than a path that does not exist; use `.ico` for Windows, `.icns` for macOS, and `.png` for Linux/AppImage.
- Add `description` and `author` to `package.json` to avoid metadata warnings.

## Validation workflow

Before packaging:

1. Run `npm run transpile:electron` and verify `dist-electron/main.js` exists.
2. Run `npm run build` and verify `dist-react/index.html` exists.
3. Start `npm run dev` and confirm both Vite and Electron start.
4. Run the target platform build and verify the expected artifact appears in `dist/`.
5. Inspect the generated ASAR or unpacked app to confirm `dist-electron/main.js` and `dist-react/index.html` are present.

Do not claim packaging is successful until a platform build exits with code 0 and the artifact is present.
