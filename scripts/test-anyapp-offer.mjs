import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../docs/site/anyapp-offer.js", import.meta.url), "utf8");
const sha = "a".repeat(40);
const digest = "b".repeat(64);
const validDownload = { schema: "anyapp.windows-download.v1", available: true, distribution: "development", signed: false, file: "downloads/AnyApp.exe", sourceSha: sha, sha256: digest, bytes: 123456, runUrl: "https://github.com/TrentBest/AnyApp/actions/runs/12345" };
const validBuild = { schema: "anyapp.pages-build.v1", sourceSha: sha };

async function run({ platform = "Windows", mobile = false, download = validDownload, build = validBuild, dismissed = false } = {}) {
  const offer = { hidden: true, dataset: {}, listeners: {}, addEventListener(name, callback) { this.listeners[name] = callback; } };
  const dismiss = { listeners: {}, addEventListener(name, callback) { this.listeners[name] = callback; } };
  const values = new Map(dismissed ? [["workshop.anyapp.desktop-offer.dismissed", "1"]] : []);
  let fetchCount = 0;
  const context = {
    document: { getElementById(id) { return id === "anyapp-desktop-offer" ? offer : id === "anyapp-offer-dismiss" ? dismiss : null; } },
    navigator: { platform, userAgent: "test", userAgentData: { platform, mobile } },
    sessionStorage: { getItem(key) { return values.get(key) ?? null; }, setItem(key, value) { values.set(key, value); } },
    fetch: async url => { fetchCount++; const value = String(url).endsWith("download.json") ? download : build; return { ok: true, json: async () => value }; },
    URL, Promise, Number, String, RegExp, Error, console
  };
  vm.runInNewContext(source, context);
  await new Promise(resolve => setImmediate(resolve));
  return { offer, dismiss, values, fetchCount };
}

let result = await run();
assert.equal(result.offer.hidden, false, "verified Windows desktop should see the invitation");
assert.equal(result.offer.dataset.state, "ready");

result = await run({ platform: "Windows", mobile: true });
assert.equal(result.offer.hidden, true, "Windows mobile/tablet must not see the invitation");
assert.equal(result.fetchCount, 0, "mobile must not fetch AnyApp metadata");

result = await run({ platform: "MacIntel", mobile: false });
assert.equal(result.offer.hidden, true, "non-Windows desktop must not see a Windows-only invitation");
assert.equal(result.fetchCount, 0);

result = await run({ download: { ...validDownload, sourceSha: "c".repeat(40) } });
assert.equal(result.offer.hidden, true, "stale/mismatched source metadata must suppress the invitation");

result = await run({ download: { ...validDownload, sha256: "not-a-digest" } });
assert.equal(result.offer.hidden, true, "invalid checksum metadata must suppress the invitation");

result = await run({ dismissed: true });
assert.equal(result.offer.hidden, true, "session dismissal must suppress the invitation");
assert.equal(result.fetchCount, 0);

result = await run();
result.dismiss.listeners.click();
assert.equal(result.offer.hidden, true, "dismiss action must hide the invitation");
assert.equal(result.values.get("workshop.anyapp.desktop-offer.dismissed"), "1");

console.log("PASS: Windows desktop gating, mobile/non-Windows suppression, exact metadata, checksum, and session dismissal.");
