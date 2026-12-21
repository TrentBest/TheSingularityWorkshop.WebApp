(() => {
  "use strict";

  const target = document.getElementById("experience-manifest-summary");
  if (!target) return;

  const render = async () => {
    try {
      const response = await fetch("./experience-manifest.json", { cache: "no-store" });
      if (!response.ok) throw new Error(`Manifest request failed: HTTP ${response.status}`);
      const manifest = await response.json();
      const isRecord = value => typeof value === "object" && value !== null && !Array.isArray(value);
      const isText = value => typeof value === "string" && value.trim().length > 0;
      const isVersion = value => isRecord(value) &&
        ["major", "minor", "patch"].every(part => Number.isSafeInteger(value[part]) && value[part] >= 0);
      const validArtifacts = Array.isArray(manifest.artifacts) && manifest.artifacts.every(artifact =>
        isRecord(artifact) &&
        isText(artifact.bundleId) &&
        isText(artifact.version) &&
        typeof artifact.sha256 === "string" &&
        /^[a-fA-F0-9]{64}$/.test(artifact.sha256));
      const validRequirements = Array.isArray(manifest.requirements) && manifest.requirements.every(requirement =>
        isRecord(requirement) &&
        isText(requirement.capabilityId) &&
        typeof requirement.required === "boolean" &&
        isRecord(requirement.contractVersions) &&
        isVersion(requirement.contractVersions.minimumInclusive) &&
        (requirement.contractVersions.maximumExclusive === null ||
          isVersion(requirement.contractVersions.maximumExclusive)));

      if (manifest.schemaVersion !== 1 ||
          !Number.isSafeInteger(manifest.experienceId) ||
          manifest.experienceId <= 0 ||
          !isText(manifest.experienceKey) ||
          !isText(manifest.version) ||
          !isText(manifest.title) ||
          !validArtifacts ||
          !validRequirements) {
        throw new Error("The loaded document does not match the expected Experience manifest v1 shape, including artifact pins and semantic requirement versions.");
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
