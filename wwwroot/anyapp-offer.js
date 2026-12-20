(() => {
  "use strict";
  const offer = document.getElementById("anyapp-live-desktop-offer");
  const dismiss = document.getElementById("anyapp-live-offer-dismiss");
  if (!offer || !dismiss) return;

  const platform = navigator.userAgentData?.platform || navigator.platform || "";
  const mobile = navigator.userAgentData?.mobile ?? /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");
  const touchFirst = navigator.maxTouchPoints > 0 &&
    typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
  if (mobile || touchFirst || !/Windows/i.test(platform)) return;

  const dismissedKey = "workshop.anyapp.desktop-offer.dismissed";
  try { if (sessionStorage.getItem(dismissedKey) === "1") return; } catch { /* best effort */ }

  const metadataBase = "https://trentbest.github.io/AnyApp/";
  const validSha = value => typeof value === "string" && /^[0-9a-f]{40}$/.test(value);
  const validDigest = value => typeof value === "string" && /^[0-9a-f]{64}$/.test(value);

  async function verifyAndShow() {
    try {
      const [downloadResponse, buildResponse] = await Promise.all([
        fetch(new URL("download.json", metadataBase), { cache: "no-store", mode: "cors" }),
        fetch(new URL("build.json", metadataBase), { cache: "no-store", mode: "cors" })
      ]);
      if (!downloadResponse.ok || !buildResponse.ok) return;
      const [download, build] = await Promise.all([downloadResponse.json(), buildResponse.json()]);
      const valid = download.schema === "anyapp.windows-download.v1" &&
        download.available === true &&
        download.distribution === "development" &&
        download.signed === false &&
        download.file === "downloads/AnyApp.exe" &&
        validSha(download.sourceSha) && download.sourceSha === build.sourceSha &&
        validDigest(download.sha256) &&
        Number.isSafeInteger(download.bytes) && download.bytes > 0 &&
        typeof download.runUrl === "string" &&
        /^https:\/\/github\.com\/TrentBest\/AnyApp\/actions\/runs\/[0-9]+$/.test(download.runUrl);
      if (!valid) return;
      offer.hidden = false;
      offer.dataset.state = "ready";
    } catch {
      // If metadata or cross-origin access is unavailable, keep the offer hidden.
    }
  }

  dismiss.addEventListener("click", () => {
    offer.hidden = true;
    offer.dataset.state = "dismissed";
    try { sessionStorage.setItem(dismissedKey, "1"); } catch { /* best effort */ }
  });
  void verifyAndShow();
})();
