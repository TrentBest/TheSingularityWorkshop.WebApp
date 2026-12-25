(() => {
  "use strict";

  const root = document.getElementById("pipeline-observatory");
  if (!root) return;

  const hosts = {
    anyapp: {
      name: "AnyApp",
      role: "Native desktop manifestation",
      boundary: "Owns desktop lifecycle, local machine capabilities, and desktop presentation. It consumes the shared Experience contract; it does not redefine execution."
    },
    webapp: {
      name: "WebApp",
      role: "Reusable browser/server host",
      boundary: "Owns ASP.NET Core lifecycle, HTTP/browser boundaries, web sessions, and observable web presentation. The server host is not the static GitHub Pages artifact."
    },
    myvr: {
      name: "MyVR",
      role: "Immersive manifestation",
      boundary: "Owns immersive input, spatial presentation, and device-specific interaction while preserving the same Experience identity and execution semantics."
    },
    serverapp: {
      name: "ServerApp",
      role: "Server manifestation",
      boundary: "Owns server-side hosting and service boundaries. It must consume the same canonical execution contract rather than create a server-only executor."
    },
    consoleapp: {
      name: "ConsoleApp",
      role: "Command-line manifestation",
      boundary: "Owns terminal input, automation, and text presentation while consuming the same manifest, artifacts, and execution lifecycle."
    }
  };

  const selector = root.querySelector("[data-host-selector]");
  const title = root.querySelector("[data-host-title]");
  const role = root.querySelector("[data-host-role]");
  const boundary = root.querySelector("[data-host-boundary]");

  function selectHost(key) {
    const host = hosts[key];
    if (!host) return;
    title.textContent = host.name;
    role.textContent = host.role;
    boundary.textContent = host.boundary;
    for (const button of selector.querySelectorAll("button[data-host]")) {
      const selected = button.dataset.host === key;
      button.setAttribute("aria-pressed", String(selected));
    }
  }

  selector.addEventListener("click", event => {
    const button = event.target.closest("button[data-host]");
    if (button && selector.contains(button)) selectHost(button.dataset.host);
  });

  selectHost("webapp");
})();
