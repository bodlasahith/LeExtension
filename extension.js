// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
const vscode = require("vscode");

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
function getWebviewContent(webview, extensionPath) {
  // Use images/sheet_1.png and images/sheet_2.png
  const sprite1 = webview.asWebviewUri(
    vscode.Uri.file(path.join(extensionPath, "images", "sheet_1.png"))
  );
  const sprite2 = webview.asWebviewUri(
    vscode.Uri.file(path.join(extensionPath, "images", "sheet_2.png"))
  );
  const sprite3 = webview.asWebviewUri(
    vscode.Uri.file(path.join(extensionPath, "images", "sheet_3.png"))
  );
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Basketball Sprite</title>
      <style>
        body { background: #1e1e1e; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; }
        canvas { border: 2px solid white; image-rendering: pixelated; margin-top: 20px; }
        .info { margin-top: 10px; color: #fff; }
      </style>
    </head>
    <body>
      <h2>Sprite Animation Demo</h2>
      <canvas id="spriteCanvas" width="256" height="400"></canvas>
      <div class="info">Left/Right arrows: switch spritesheet. Space: animate. (Dribble/Shoot)</div>
      <script>
        const canvas = document.getElementById('spriteCanvas');
        const ctx = canvas.getContext('2d');
        const sheetSources = ['${sprite1}', '${sprite2}', '${sprite3}'];
        let currentSheet = 0;
        let frame = 0;
        let animating = false;
        let frameCount = 12; // 3x4 grid
        // Default frame dimensions
        let frameW = 256, frameH = 320;
        // Custom frame height for third sheet
        const frameHeights = [320, 320, 400];

        let sheetImg = new window.Image();
        sheetImg.src = sheetSources[currentSheet];

        sheetImg.onload = () => drawFrame(0);

        function drawFrame(f) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          let col = f % 4;
          let row = Math.floor(f / 4);
          let h = frameHeights[currentSheet];
          ctx.drawImage(sheetImg, col * frameW, row * h, frameW, h, 0, 0, canvas.width, canvas.height);
        }

        function animateAction() {
          if (animating) return;
          animating = true;
          let f = 0;
          const interval = setInterval(() => {
            drawFrame(f);
            f++;
            if (f >= frameCount) {
              clearInterval(interval);
              animating = false;
              drawFrame(0);
            }
          }, 100);
        }

        document.addEventListener('keydown', (e) => {
          if (e.code === 'ArrowRight') {
            currentSheet = (currentSheet + 1) % sheetSources.length;
            sheetImg.src = sheetSources[currentSheet];
            frame = 0;
            setTimeout(() => drawFrame(0), 50);
          } else if (e.code === 'ArrowLeft') {
            currentSheet = (currentSheet - 1 + sheetSources.length) % sheetSources.length;
            sheetImg.src = sheetSources[currentSheet];
            frame = 0;
            setTimeout(() => drawFrame(0), 50);
          } else if (e.code === 'Space' || e.code === 'Enter') {
            animateAction();
          }
        });

        // Handle messages from the extension
        window.addEventListener('message', (event) => {
          const message = event.data;
          if (message.command === 'triggerAnimation') {
            animateAction();
          }
        });
      </script>
    </body>
    </html>
  `;
}

/**
 * @param {vscode.ExtensionContext} context
 */
const path = require("path");
let panel;
function activate(context) {
  let disposable = vscode.commands.registerCommand("leextension.showSprite", function () {
    panel = vscode.window.createWebviewPanel(
      "spriteAnimation",
      "Sprite Animation",
      vscode.ViewColumn.One,
      {
        enableScripts: true,
        localResourceRoots: [vscode.Uri.file(path.join(context.extensionPath, "images"))],
      }
    );
    panel.webview.html = getWebviewContent(panel.webview, context.extensionPath);
  });
  context.subscriptions.push(disposable);

  vscode.commands.registerCommand("leextension.triggerAnimationOne", async () => {
    // Execute the default VS Code command to toggle the terminal
    await vscode.commands.executeCommand("workbench.action.terminal.toggleTerminal");

    // Send a message to the webview to trigger the animation
    if (panel && panel.webview) {
      panel.webview.postMessage({ command: "triggerAnimation" });
    }
  });
  vscode.commands.registerCommand("leextension.triggerAnimationTwo", async () => {
    // Execute the default VS Code command to toggle the terminal
    await vscode.commands.executeCommand("editor.action.clipboardCopyAction");

    // Send a message to the webview to trigger the animation
    if (panel && panel.webview) {
      panel.webview.postMessage({ command: "triggerAnimation" });
    }
  });
  vscode.commands.registerCommand("leextension.triggerAnimationThree", async () => {
    // Execute the default VS Code command to toggle the terminal
    await vscode.commands.executeCommand("editor.action.clipboardPasteAction");

    // Send a message to the webview to trigger the animation
    if (panel && panel.webview) {
      panel.webview.postMessage({ command: "triggerAnimation" });
    }
  });
  vscode.commands.registerCommand("leextension.triggerAnimationFour", async () => {
    // Execute the default VS Code command to toggle the terminal
    await vscode.commands.executeCommand("editor.action.clipboardCutAction");

    // Send a message to the webview to trigger the animation
    if (panel && panel.webview) {
      panel.webview.postMessage({ command: "triggerAnimation" });
    }
  });
  vscode.commands.registerCommand("leextension.triggerAnimationFive", async () => {
    // Execute the default VS Code command to toggle the terminal
    await vscode.commands.executeCommand("workbench.action.files.openFile");

    // Send a message to the webview to trigger the animation
    if (panel && panel.webview) {
      panel.webview.postMessage({ command: "triggerAnimation" });
    }
  })
  vscode.commands.registerCommand("leextension.triggerAnimationSix", async () => {
    // Execute the default VS Code command to toggle the terminal
    await vscode.commands.executeCommand("undo");

    // Send a message to the webview to trigger the animation
    if (panel && panel.webview) {
      panel.webview.postMessage({ command: "triggerAnimation" });
    }
  })
  vscode.commands.registerCommand("leextension.triggerAnimationSeven", async () => {
    // Execute the default VS Code command to toggle the terminal
    await vscode.commands.executeCommand("redo");

    // Send a message to the webview to trigger the animation
    if (panel && panel.webview) {
      panel.webview.postMessage({ command: "triggerAnimation" });
    }
  })
}

// This method is called when your extension is deactivated
function deactivate() {}

module.exports = {
  activate,
  deactivate,
};
