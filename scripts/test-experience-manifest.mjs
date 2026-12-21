import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const readerSource = await readFile(new URL("../docs/site/experience-manifest.js", import.meta.url), "utf8");
const fixturePath = process.argv[2] ?? "docs/site/experience-manifest.json";
const fixture = JSON.parse(await readFile(fixturePath, "utf8"));

async function executeReader({ manifest = fixture, responseOk = true, status = 200, targetPresent = true } = {}) {
  const target = { textContent: "Loading…" };
  let fetchCalls = 0;
  const context = {
    document: {
      getElementById(id) {
        assert.equal(id, "experience-manifest-summary");
        return targetPresent ? target : null;
      }
    },
    fetch: async (url, options) => {
      fetchCalls += 1;
      assert.equal(url, "./experience-manifest.json");
      assert.equal(options.cache, "no-store");
      return {
        ok: responseOk,
        status,
        json: async () => manifest
      };
    }
  };

  vm.runInNewContext(readerSource, context, { filename: "experience-manifest.js" });
  await new Promise(resolve => setImmediate(resolve));
  return { output: target.textContent, fetchCalls };
}

const valid = await executeReader();
assert.match(valid.output, /Experience: minesweeper \(#4201\)/);
assert.match(valid.output, /Version: 0\.1\.0/);
assert.match(valid.output, /Immutable artifact roots:/);
assert.match(valid.output, /workshop-minesweeper-rules@0\.1\.0/);
assert.match(valid.output, /sha256: 0{64}/);
assert.match(valid.output, /workshop\.input\.pointer >=1\.0\.0 <2\.0\.0 \(required\)/);
assert.match(valid.output, /workshop\.presentation\.grid >=1\.0\.0 \(required\)/);
assert.equal(valid.fetchCalls, 1);

const malformed = await executeReader({ manifest: { schemaVersion: 2 } });
assert.match(malformed.output, /does not match the expected Experience manifest v1 shape/);

const malformedArtifact = JSON.parse(JSON.stringify(fixture));
malformedArtifact.artifacts[0].sha256 = "not-a-digest";
const invalidArtifact = await executeReader({ manifest: malformedArtifact });
assert.match(invalidArtifact.output, /artifact pins and semantic requirement versions/);

const malformedRequirement = JSON.parse(JSON.stringify(fixture));
malformedRequirement.requirements[0].contractVersions.minimumInclusive.major = "1";
const invalidRequirement = await executeReader({ manifest: malformedRequirement });
assert.match(invalidRequirement.output, /artifact pins and semantic requirement versions/);

const unavailable = await executeReader({ responseOk: false, status: 503 });
assert.match(unavailable.output, /Manifest request failed: HTTP 503/);

const absentTarget = await executeReader({ targetPresent: false });
assert.equal(absentTarget.fetchCalls, 0);
assert.equal(absentTarget.output, "Loading…");

console.log("PASS: canonical Experience manifest renders; malformed and unavailable responses fail visibly; absent target performs no fetch.");
