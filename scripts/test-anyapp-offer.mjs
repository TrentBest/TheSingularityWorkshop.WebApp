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

console.log("PASS: Pages and live invitations; Windows desktop gating, touch-first suppression, metadata verification, checksum, and session dismissal.");
