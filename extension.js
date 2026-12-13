const vscode = require("vscode");
const path = require("path");
const crypto = require("crypto");

// Each sprite sheet is a grid of equally sized frames. The frame size is
// computed from the image's real dimensions in the webview, so only the grid
// shape lives here.
const SHEETS = [
  { file: "sheet_1.png", cols: 4, rows: 3 },
  { file: "sheet_2.png", cols: 4, rows: 3 },
  { file: "sheet_3.png", cols: 4, rows: 4 },
];

// Shortcut commands: each runs the normal VS Code action, then pokes the
// sprite (if its panel is open). Keybindings live in package.json.
const TRIGGERS = {
  "leextension.triggerAnimationOne": "workbench.action.terminal.toggleTerminal",
  "leextension.triggerAnimationTwo": "editor.action.clipboardCopyAction",
  "leextension.triggerAnimationThree": "editor.action.clipboardPasteAction",
  "leextension.triggerAnimationFour": "editor.action.clipboardCutAction",
  "leextension.triggerAnimationFive": "workbench.action.files.openFile",
  "leextension.triggerAnimationSix": "undo",
  "leextension.triggerAnimationSeven": "redo",
};

/** @type {vscode.WebviewPanel | undefined} */
let panel;

function getWebviewContent(webview, extensionPath) {
  const nonce = crypto.randomBytes(16).toString("base64");
  const sheets = SHEETS.map((s) => ({
    src: webview
      .asWebviewUri(vscode.Uri.file(path.join(extensionPath, "images", s.file)))
      .toString(),
    cols: s.cols,
    rows: s.rows,
  }));

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${webview.cspSource}; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>LeExtension</title>
  <style>
    body { background: var(--vscode-editor-background, #1e1e1e); color: var(--vscode-foreground, #fff);
           display: flex; flex-direction: column; align-items: center; justify-content: center;
           min-height: 100vh; margin: 0; font-family: var(--vscode-font-family, sans-serif); }
    canvas { border: 2px solid currentColor; image-rendering: pixelated; margin-top: 12px;
             width: 256px; max-width: 90vw; height: auto; }
    .info { margin-top: 10px; opacity: 0.8; text-align: center; max-width: 320px; }
  </style>
</head>
<body>
  <canvas id="spriteCanvas" width="256" height="341"></canvas>
  <div class="info">Left/Right: switch sprite sheet · Space: animate.<br>Copy, paste, cut, undo, redo, open file and the terminal toggle also make him move.</div>
  <script nonce="${nonce}">
    const sheets = ${JSON.stringify(sheets)};
    const canvas = document.getElementById('spriteCanvas');
    const ctx = canvas.getContext('2d');
    let current = 0;
    let animating = false;
    const img = new Image();

    function frameSize() {
      const s = sheets[current];
      return { w: img.naturalWidth / s.cols, h: img.naturalHeight / s.rows };
    }

    function drawFrame(f) {
      if (!img.complete || !img.naturalWidth) return;
      const s = sheets[current];
      const { w, h } = frameSize();
      const col = f % s.cols;
      const row = Math.floor(f / s.cols);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, col * w, row * h, w, h, 0, 0, canvas.width, canvas.height);
    }

    function loadSheet(i) {
      current = (i + sheets.length) % sheets.length;
      img.src = sheets[current].src;
    }

    img.onload = () => {
      const { w, h } = frameSize();
      canvas.width = Math.round(w);
      canvas.height = Math.round(h);
      ctx.imageSmoothingEnabled = false;
      drawFrame(0);
    };

    function animate() {
      if (animating) return;
      animating = true;
      const total = sheets[current].cols * sheets[current].rows;
      let f = 0;
      const timer = setInterval(() => {
        drawFrame(f++);
        if (f >= total) {
          clearInterval(timer);
          animating = false;
          drawFrame(0);
        }
      }, 100);
    }

    document.addEventListener('keydown', (e) => {
      if (animating) return;
      if (e.code === 'ArrowRight') loadSheet(current + 1);
      else if (e.code === 'ArrowLeft') loadSheet(current - 1);
      else if (e.code === 'Space' || e.code === 'Enter') animate();
    });

    window.addEventListener('message', (event) => {
      if (event.data && event.data.command === 'triggerAnimation') animate();
    });

    loadSheet(0);
  </script>
</body>
</html>`;
}

function showSprite(context) {
  if (panel) {
    panel.reveal(vscode.ViewColumn.Beside, true);
    return;
  }
  panel = vscode.window.createWebviewPanel(
    "leextension.sprite",
    "LeExtension",
    { viewColumn: vscode.ViewColumn.Beside, preserveFocus: true },
    {
      enableScripts: true,
      localResourceRoots: [vscode.Uri.file(path.join(context.extensionPath, "images"))],
    }
  );
  panel.webview.html = getWebviewContent(panel.webview, context.extensionPath);
  panel.onDidDispose(() => {
    panel = undefined;
  }, null, context.subscriptions);
}

function animateSprite() {
  if (panel) {
    // A hidden panel can't receive messages; ignore that instead of erroring.
    Promise.resolve(panel.webview.postMessage({ command: "triggerAnimation" })).catch(() => {});
  }
}

/**
 * @param {vscode.ExtensionContext} context
 */
function activate(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand("leextension.showSprite", () => showSprite(context))
  );

  for (const [command, builtin] of Object.entries(TRIGGERS)) {
    context.subscriptions.push(
      vscode.commands.registerCommand(command, async () => {
        // Always run the real action first so the shortcut keeps working
        // even if the animation part fails.
        try {
          await vscode.commands.executeCommand(builtin);
        } finally {
          animateSprite();
        }
      })
    );
  }
}

function deactivate() {}

module.exports = {
  activate,
  deactivate,
  // exported for tests
  SHEETS,
  TRIGGERS,
};
