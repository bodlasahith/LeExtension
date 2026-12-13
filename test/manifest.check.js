// Plain-Node consistency check (no VS Code needed): every command a
// keybinding points at must be contributed (so VS Code can activate the
// extension on first use) and registered by activate().
const assert = require("assert");
const Module = require("module");
const pkg = require("../package.json");

const registered = [];
const fakeVscode = {
  commands: {
    registerCommand: (id) => (registered.push(id), { dispose() {} }),
    executeCommand: async () => {},
  },
  window: {}, Uri: { file: (p) => p }, ViewColumn: { Beside: -2 },
};
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  return req === "vscode" ? fakeVscode : origLoad.call(this, req, ...rest);
};
const ext = require("../extension.js");
ext.activate({ subscriptions: [], extensionPath: __dirname });

const contributed = pkg.contributes.commands.map((c) => c.command);
const bound = [...new Set(pkg.contributes.keybindings.map((k) => k.command))];

for (const id of contributed) assert(registered.includes(id), `${id} is contributed but never registered`);
for (const id of bound) {
  assert(contributed.includes(id), `keybinding command ${id} is not in contributes.commands`);
  assert(registered.includes(id), `keybinding command ${id} is not registered`);
}
for (const k of pkg.contributes.keybindings) {
  const builtin = ext.TRIGGERS[k.command];
  if (builtin && /clipboard|^undo$|^redo$/.test(builtin)) {
    assert(/editorTextFocus/.test(k.when || ""), `${k.key} (${builtin}) must be limited to editorTextFocus`);
  }
}
for (const field of ["publisher", "description", "icon", "repository"]) assert(pkg[field], `package.json needs "${field}"`);
console.log(`ok: ${registered.length} commands registered, ${bound.length} keybinding commands checked`);
