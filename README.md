# Personal Project Manager · Local edition

Daily, Weekly, Monthly, and Long-term boards with task dragging, categories, rollover, and progress reports. The app opens directly to the board and runs offline.

## Start the Windows package

Extract the ZIP and double-click **Start PPM.cmd**. Your default browser opens at `http://127.0.0.1:4173/`. Keep the launcher window open while using the app. Close it to stop the app.

## Build from source

With Node.js 24.15 or newer:

```sh
npm ci
npm --prefix client ci
npm run build
npm start
```

On Windows you can also double-click **Start PPM.cmd** after building. To develop the UI, run `npm --prefix client run dev` in a second terminal while the local app runs.

## Data

The app uses one SQLite file. It starts with an empty workspace and has no accounts, sharing, or synchronization with the hosted edition.

- Windows: `%LOCALAPPDATA%\Personal Project Manager\ppm.sqlite`
- macOS: `~/Library/Application Support/Personal Project Manager/ppm.sqlite`
- Linux: `${XDG_DATA_HOME:-$HOME/.local/share}/personal-project-manager/ppm.sqlite`

Close the app before copying the SQLite file for a backup. Set `PPM_DATA_DIR` to use another data directory or `PPM_PORT` to use another loopback port.

## Tests

```sh
npm --prefix client run lint
npm run build
npm test
```
