# QuickCut

QuickCut is an Electron + React + TypeScript desktop application for inspecting video streams, normalizing clips to match a reference video's encoding parameters, and losslessly concatenating them with FFmpeg.

## Features

- **Multi-File Video Import & Probing**: Pick multiple video files (`.mp4`, `.mov`, `.avi`, `.mkv`, `.webm`) and inspect video, audio, and container metadata using `ffprobe`.
- **Queue Management**: Organize loaded batches, reorder queues, and manage individual clips inside the **Manage Queue** modal.
- **Stream-Parity Encoding**: Automatically selects the longest video in each batch as the reference (`mainVideo`) and re-encodes the other clips to match its codec, bitrate/CRF, profile, level, pixel format, resolution (with aspect-preserving padding), frame rate, color metadata, rotation, and audio stream.
- **Lossless Concatenation**: Merges all stream-compatible clips using FFmpeg's `concat` demuxer (`-c copy`) into `<mainName>_merged<ext>`.
- **Real-Time Progress Pipeline**: Streams live encoding progress (percentage, active job, FPS, completion, and errors) from the main process to the `ExportPage` UI via `@electron-toolkit/typed-ipc`.

## Tech Stack

- **Desktop & Build**: Electron, `electron-vite`, `electron-builder`
- **Frontend**: React 19, TypeScript, Material UI (`@mui/material`), `react-router-dom`
- **Media Processing**: `fluent-ffmpeg`, `ffprobe-static`
- **Typed IPC**: `@electron-toolkit/typed-ipc`

## Prerequisites

- **Node.js** (LTS recommended)
- **FFmpeg** installed and available on your system `PATH` (used by `fluent-ffmpeg` for encoding and merging; `ffprobe` is bundled via `ffprobe-static`).

## Getting Started

```bash
# Install dependencies
npm install

# Start in development mode
npm run dev
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run Electron + Vite dev server |
| `npm run build` | Build main, preload, and renderer bundles |
| `npm run preview` | Preview the built Electron app |
| `npm run typecheck` | Run TypeScript checks for both Node and Web targets |
| `npm run typecheck:node` | Run TypeScript check for main/preload (`tsconfig.node.json`) |
| `npm run typecheck:web` | Run TypeScript check for renderer (`tsconfig.web.json`) |
| `npm run dist` | Build and package distributable app with `electron-builder` |

## Project Structure

```text
src/
├── main/
│   ├── index.ts                      # Electron app lifecycle
│   ├── ipc/
│   │   ├── index.ts                  # Registers all IPC handlers
│   │   ├── systemHandlers.ts         # App info & ping IPC handlers
│   │   └── videoHandlers.ts          # Video picking & batch encode IPC handlers
│   ├── services/
│   │   ├── videoMetadataService.ts   # ffprobe metadata extraction
│   │   └── videoEncodeService.ts     # Stream-matching encode & lossless concat
│   └── windows/
│       └── mainWindow.ts             # BrowserWindow configuration
├── preload/
│   └── index.ts                      # Typed contextBridge API (@electron-toolkit/typed-ipc)
├── renderer/
│   └── src/
│       ├── App.tsx                   # HashRouter routes (/ and /export)
│       ├── pages/
│       │   ├── HomePage.tsx          # Dropzone, queue table, ManageQueue modal
│       │   └── ExportPage.tsx        # Real-time batch encode progress view
│       ├── components/
│       │   └── AppHeader.tsx
│       ├── services/
│       │   └── electronApi.ts        # Renderer wrapper for window.electronApi
│       └── styles/
│           ├── globals.css
│           └── home.css
└── shared/
    ├── constants/
    │   └── ipcChannels.ts            # Shared IPC channel names
    └── types/
        └── ipc.ts                    # Shared IPC payload & event map types
```
