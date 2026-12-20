(() => {
  "use strict";

  const offer = document.getElementById("anyapp-desktop-offer");
  const dismiss = document.getElementById("anyapp-offer-dismiss");
  if (!offer || !dismiss) return;

  const platform = navigator.userAgentData?.platform || navigator.platform || "";
  const mobile = navigator.userAgentData?.mobile ?? /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");
  const touchFirst = navigator.maxTouchPoints > 0 &&
    typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
  const windowsDesktop = !mobile && !touchFirst && /Windows/i.test(platform);
  if (!windowsDesktop) return;

  const dismissedKey = "workshop.anyapp.desktop-offer.dismissed";
  try {
    if (sessionStorage.getItem(dismissedKey) === "1") return;
  } catch {
    // Storage may be unavailable; the invitation remains dismissible for this view.
  }

  const metadataBase = "https://trentbest.github.io/AnyApp/";
  const validSha = value => typeof value === "string" && /^[0-9a-f]{40}$/.test(value);
  const validDigest = value => typeof value === "string" && /^[0-9a-f]{64}$/.test(value);

  async function showWhenVerified() {
    try {
      const [downloadResponse, buildResponse] = await Promise.all([
        fetch(new URL("download.json", metadataBase), { cache: "no-store", mode: "cors" }),
        fetch(new URL("build.json", metadataBase), { cache: "no-store", mode: "cors" })
      ]);
      if (!downloadResponse.ok || !buildResponse.ok) return;
      const [download, build] = await Promise.all([downloadResponse.json(), buildResponse.json()]);
      const verified = download.schema === "anyapp.windows-download.v1" &&
        download.available === true &&
        download.distribution === "development" &&
        download.signed === false &&
        download.file === "downloads/AnyApp.exe" &&
        validSha(download.sourceSha) && download.sourceSha === build.sourceSha &&
        validDigest(download.sha256) &&
        Number.isSafeInteger(download.bytes) && download.bytes > 0 &&
        typeof download.runUrl === "string" && /^https:\/\/github\.com\/TrentBest\/AnyApp\/actions\/runs\/[0-9]+$/.test(download.runUrl);
      if (!verified) return;
      offer.hidden = false;
      offer.dataset.state = "ready";
    } catch {
      // No metadata or no cross-origin access means no invitation, never a dead CTA.
    }
  }

  dismiss.addEventListener("click", () => {
    offer.hidden = true;
    offer.dataset.state = "dismissed";
    try { sessionStorage.setItem(dismissedKey, "1"); } catch { /* best effort */ }
  });

  void showWhenVerified();
})();
