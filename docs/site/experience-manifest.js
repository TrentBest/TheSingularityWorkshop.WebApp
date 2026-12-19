(() => {
  "use strict";

  const target = document.getElementById("experience-manifest-summary");
  if (!target) return;

  const render = async () => {
    try {
      const response = await fetch("./experience-manifest.json", { cache: "no-store" });
      if (!response.ok) throw new Error(`Manifest request failed: HTTP ${response.status}`);
      const manifest = await response.json();
      if (manifest.schemaVersion !== 1 ||
          !Number.isSafeInteger(manifest.experienceId) ||
          typeof manifest.experienceKey !== "string" ||
          typeof manifest.version !== "string" ||
          !Array.isArray(manifest.artifacts) ||
          !Array.isArray(manifest.requirements)) {
        throw new Error("The loaded document does not match the expected Experience manifest v1 shape.");
      }

      const lines = [
        `Experience: ${manifest.experienceKey} (#${manifest.experienceId})`,
        `Version: ${manifest.version}`,
        `Title: ${manifest.title}`,
        "",
        "Immutable artifact roots:"
      ];
      for (const artifact of manifest.artifacts) {
        lines.push(`  ${artifact.bundleId}@${artifact.version}`);
        lines.push(`    sha256: ${artifact.sha256}`);
      }
      lines.push("", "Semantic requirements:");
      for (const requirement of manifest.requirements) {
        const range = requirement.contractVersions.maximumExclusive
          ? `>=${requirement.contractVersions.minimumInclusive.major}.${requirement.contractVersions.minimumInclusive.minor}.${requirement.contractVersions.minimumInclusive.patch} <${requirement.contractVersions.maximumExclusive.major}.${requirement.contractVersions.maximumExclusive.minor}.${requirement.contractVersions.maximumExclusive.patch}`
          : `>=${requirement.contractVersions.minimumInclusive.major}.${requirement.contractVersions.minimumInclusive.minor}.${requirement.contractVersions.minimumInclusive.patch}`;
        lines.push(`  ${requirement.capabilityId} ${range} (${requirement.required ? "required" : "optional"})`);
      }
      target.textContent = lines.join("\n");
    } catch (error) {
      target.textContent = `Manifest unavailable: ${error instanceof Error ? error.message : String(error)}`;
    }
  };

  void render();
})();
