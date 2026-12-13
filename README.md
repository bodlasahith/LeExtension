# LeExtension

**An 8-bit LeBron sprite buddy for VS Code who dribbles, shoots and celebrates when you copy, paste, undo and more.**

![LeExtension sprite animation](images/preview.gif)

Part of the [LeExtension Bundle](https://github.com/bodlasahith/LeExtensionBundle), which also installs the matching [LeExtensionTheme](https://github.com/bodlasahith/LeExtensionTheme) color themes.

## Use it

1. Open the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`) and run **LeExtension: Show Sprite**. The sprite opens in a panel beside your editor.
2. Keep coding. These shortcuts still do their normal job, and they also make the sprite animate:

| Action | Windows / Linux | macOS | Where |
| --- | --- | --- | --- |
| Toggle terminal | `` Ctrl+` `` | `` Ctrl+` `` | anywhere |
| Copy | `Ctrl+C` | `Cmd+C` | text editor |
| Cut | `Ctrl+X` | `Cmd+X` | text editor |
| Paste | `Ctrl+V` | `Cmd+V` | text editor |
| Undo | `Ctrl+Z` | `Cmd+Z` | text editor |
| Redo | `Ctrl+Y` | `Cmd+Shift+Z` | text editor |
| Open file | `Ctrl+O` | `Cmd+O` | anywhere |

Clipboard and undo/redo shortcuts are only taken over inside the text editor, so the terminal, search boxes and other inputs behave exactly as usual.

Inside the sprite panel: **Left/Right** switches between the three sprite sheets, **Space** plays an animation.

## How it works

- The sprite is a canvas in a webview that plays frames from a sprite-sheet grid. Frame size is computed from each sheet's real dimensions, so sheets with different grids (4×3, 4×4) line up.
- Each shortcut is rebound to a small command that runs the built-in VS Code action first and then posts a message to the webview. The real action runs even if the panel is closed.
- The commands are declared in `package.json`, so VS Code activates the extension the first time you press one of the shortcuts. You don't need to open the sprite first for copy/paste to work.

## Develop

```bash
npm install
npm run lint
npm run check   # plain-Node manifest check, no VS Code needed
```

Press `F5` in VS Code to launch an Extension Development Host. `npm test` runs the VS Code integration test harness (downloads VS Code).

## License

MIT
