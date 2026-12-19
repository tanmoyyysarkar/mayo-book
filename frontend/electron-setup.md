# Electron + React + Vite setup

This project is a solid base for future Electron applications: Vite builds the React renderer, TypeScript compiles the Electron main process, and electron-builder creates platform packages.

## Working layout

- `src/ui/`: React renderer source
- `src/electron/`: Electron main-process source
- `dist-react/`: generated renderer files
- `dist-electron/`: generated main-process JavaScript
- `dist/`: generated platform installers and AppImages

## Development commands

```text
npm run dev          Start Vite and Electron together
npm run build        Build the React renderer
npm run dist:linux   Build a Linux AppImage
npm run dist:win     Build Windows artifacts
npm run dist:mac     Build macOS artifacts
```

## Important configuration rules

- `package.json` `main` must point to `dist-electron/main.js`.
- `vite.config.ts` must use `base: "./"` and build to `dist-react`.
- `src/electron/tsconfig.json` must compile to `../../dist-electron`.
- `electron-builder.json` must include `dist-electron` and `dist-react` with exact lowercase names.
- The electron-builder platform property is `target`.
- Development loads `http://localhost:5123`; production loads `dist-react/index.html`.
- Keep `nodeIntegration: false` and `contextIsolation: true` for renderer security.
- Add real `description`, `author`, `license`, and `desktopName` package metadata where applicable.
- Replace `./desktopIcon.png` with an existing icon, or remove it until platform-specific icons are available.

## Agent setup instructions

For future projects, apply the workspace instructions in `./electron-react-vite.instructions.md`.
