# Frost Rotom

App desktop (Windows) que estima os BTUs de ar-condicionado de um quarto e sugere formas de refrescar.
Tauri + Vite + React + TypeScript. Offline, sem login.

## No WSL
- `pnpm install`
- `pnpm dev` (tela no navegador, porta 1420)
- `pnpm typecheck`, `pnpm lint`, `pnpm test`

## No Windows (clone em disco NTFS)
Precisa de Rust (MSVC), Windows SDK e WebView2.
- `pnpm install`
- `pnpm tauri dev`
