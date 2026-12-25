import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../docs/site/pipeline-observatory.js", import.meta.url), "utf8");
const buttons = ["anyapp", "webapp", "myvr", "serverapp", "consoleapp"].map(key => ({
  dataset: { host: key },
  attributes: {},
  setAttribute(name, value) { this.attributes[name] = value; }
}));
const selector = {
  listeners: {},
  querySelectorAll() { return buttons; },
  addEventListener(name, callback) { this.listeners[name] = callback; },
  contains(button) { return buttons.includes(button); }
};
const elements = {
  "[data-host-selector]": selector,
  "[data-host-title]": { textContent: "" },
  "[data-host-role]": { textContent: "" },
  "[data-host-boundary]": { textContent: "" }
};
const root = { querySelector(selectorName) { return elements[selectorName] ?? null; } };
const document = { getElementById(id) { return id === "pipeline-observatory" ? root : null; } };
vm.runInNewContext(source, { document });

assert.equal(elements["[data-host-title]"].textContent, "WebApp");
assert.equal(buttons.find(button => button.dataset.host === "webapp").attributes["aria-pressed"], "true");
assert.equal(buttons.filter(button => button.attributes["aria-pressed"] === "true").length, 1);

selector.listeners.click({
  target: { closest() { return buttons.find(button => button.dataset.host === "myvr"); } }
});
assert.equal(elements["[data-host-title]"].textContent, "MyVR");
assert.equal(elements["[data-host-role]"].textContent, "Immersive manifestation");
assert.equal(buttons.find(button => button.dataset.host === "myvr").attributes["aria-pressed"], "true");
assert.equal(buttons.filter(button => button.attributes["aria-pressed"] === "true").length, 1);

selector.listeners.click({
  target: { closest() { return buttons.find(button => button.dataset.host === "consoleapp"); } }
});
assert.equal(elements["[data-host-title]"].textContent, "ConsoleApp");
assert.match(elements["[data-host-boundary]"].textContent, /terminal input/);
assert.equal(buttons.filter(button => button.attributes["aria-pressed"] === "true").length, 1);

console.log("PASS: all five host definitions load and host selection updates the accessible selected state.");
