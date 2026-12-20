import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const sha = "a".repeat(40);
const digest = "b".repeat(64);
const validDownload = { schema: "anyapp.windows-download.v1", available: true, distribution: "development", signed: false, file: "downloads/AnyApp.exe", sourceSha: sha, sha256: digest, bytes: 123456, runUrl: "https://github.com/TrentBest/AnyApp/actions/runs/12345" };
const validBuild = { schema: "anyapp.pages-build.v1", sourceSha: sha };

async function run(source, { live = false, platform = "Windows", mobile = false, touchFirst = false, download = validDownload, build = validBuild, dismissed = false } = {}) {
  const offer = { hidden: true, dataset: {}, listeners: {}, addEventListener(name, callback) { this.listeners[name] = callback; } };
  const dismiss = { listeners: {}, addEventListener(name, callback) { this.listeners[name] = callback; } };
  const values = new Map(dismissed ? [["workshop.anyapp.desktop-offer.dismissed", "1"]] : []);
  let fetchCount = 0;
  const ids = live
    ? ["anyapp-live-desktop-offer", "anyapp-live-offer-dismiss"]
    : ["anyapp-desktop-offer", "anyapp-offer-dismiss"];
  const context = {
    document: { getElementById(id) { return id === ids[0] ? offer : id === ids[1] ? dismiss : null; } },
    navigator: { platform, userAgent: "test", maxTouchPoints: touchFirst ? 10 : 0, userAgentData: { platform, mobile } },
    window: { matchMedia: query => ({ matches: touchFirst && query === "(pointer: coarse)" }) },
    sessionStorage: { getItem(key) { return values.get(key) ?? null; }, setItem(key, value) { values.set(key, value); } },
    fetch: async url => { fetchCount++; const value = String(url).endsWith("download.json") ? download : build; return { ok: true, json: async () => value }; },
    URL, Promise, Number, String, RegExp, Error, console
  };
  vm.runInNewContext(source, context);
  await new Promise(resolve => setImmediate(resolve));
  return { offer, dismiss, values, fetchCount };
}

for (const [name, source, live] of [
  ["Pages invitation", await readFile(new URL("../docs/site/anyapp-offer.js", import.meta.url), "utf8"), false],
  ["live WebApp invitation", await readFile(new URL("../wwwroot/anyapp-offer.js", import.meta.url), "utf8"), true]
]) {
  let result = await run(source, { live });
  assert.equal(result.offer.hidden, false, name + ": verified Windows desktop should see the invitation");
  assert.equal(result.offer.dataset.state, "ready");

  result = await run(source, { live, platform: "Windows", mobile: true });
  assert.equal(result.offer.hidden, true, name + ": mobile must not see the invitation");
  assert.equal(result.fetchCount, 0, name + ": mobile must not fetch metadata");

  result = await run(source, { live, platform: "Windows", touchFirst: true });
  assert.equal(result.offer.hidden, true, name + ": touch-first Windows tablets must not see the desktop invitation");
  assert.equal(result.fetchCount, 0, name + ": touch-first devices must not fetch metadata");

  result = await run(source, { live, platform: "MacIntel", mobile: false });
  assert.equal(result.offer.hidden, true, name + ": non-Windows desktop must not see a Windows-only invitation");
  assert.equal(result.fetchCount, 0);

  result = await run(source, { live, download: { ...validDownload, sourceSha: "c".repeat(40) } });
  assert.equal(result.offer.hidden, true, name + ": mismatched source metadata must suppress the invitation");

  result = await run(source, { live, download: { ...validDownload, sha256: "not-a-digest" } });
  assert.equal(result.offer.hidden, true, name + ": invalid checksum metadata must suppress the invitation");

  result = await run(source, { live, dismissed: true });
  assert.equal(result.offer.hidden, true, name + ": session dismissal must suppress the invitation");
  assert.equal(result.fetchCount, 0);

  result = await run(source, { live });
  result.dismiss.listeners.click();
  assert.equal(result.offer.hidden, true, name + ": dismiss action must hide the invitation");
  assert.equal(result.values.get("workshop.anyapp.desktop-offer.dismissed"), "1");
}

const [liveMarkup, siteMarkup, liveStyles] = await Promise.all([
  readFile(new URL("../Components/App.razor", import.meta.url), "utf8"),
  readFile(new URL("../docs/site/index.html", import.meta.url), "utf8"),
  readFile(new URL("../wwwroot/app.css", import.meta.url), "utf8")
]);
for (const [name, markup, id] of [
  ["live WebApp invitation", liveMarkup, "anyapp-live-desktop-offer"],
  ["Pages invitation", siteMarkup, "anyapp-desktop-offer"]
]) {
  const start = markup.indexOf(`id="${id}"`);
  assert.notEqual(start, -1, name + ": invitation landmark must exist");
  const fragment = markup.slice(Math.max(0, markup.lastIndexOf("<aside", start)), markup.indexOf("</aside>", start) + 7);
  assert.match(fragment, /<a\\b[^>]*href=/, name + ": native link must be keyboard-focusable");
  assert.match(fragment, /<button\\b[^>]*type="button"/, name + ": dismissal must be a native keyboard-operable button");
  assert.match(fragment, /aria-(label|labelledby)=/, name + ": invitation must have an accessible name");
  assert.match(fragment, /aria-live="polite"|role="status"/, name + ": asynchronous appearance must be announced politely");
}
assert.match(liveStyles, /@media\\s*\\(prefers-reduced-motion:\\s*reduce\\)/, "live host must honor reduced motion");
assert.match(liveStyles, /\\.anyapp-live-offer[^}]*animation:\\s*none/s, "live invitation must not animate for reduced-motion users");
assert.match(siteMarkup, /@media\\s*\\(prefers-reduced-motion:\\s*reduce\\)/, "Pages invitation must honor reduced motion");

console.log("PASS: Pages and live invitations; device gating, metadata verification, dismissal, keyboard semantics, and reduced-motion support.");
