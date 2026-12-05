(() => {
  "use strict";

  const actorStorage = "newyear-parity-actor";
  const actorPattern = /^[a-f0-9]{64}$/;
  function newActor() {
    return Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, "0")).join("");
  }

  let actor = newActor();
  try {
    const existing = localStorage.getItem(actorStorage);
    if (actorPattern.test(existing || "")) actor = existing;
    else localStorage.setItem(actorStorage, actor);
  } catch {
    // Storage may be disabled. This page can still operate with an ephemeral actor.
  }

  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  async function call(op, args) {
    const response = await fetch("/compat/state", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Parity-Actor": actor },
      body: JSON.stringify({ op, args, zone }),
    });
    const data = await response.json();
    if (response.ok) return data;
    const error = new Error(data.message || "Try again in a moment.");
    error.code = data.error;
    throw error;
  }

  const method = op => (...args) => call(op, args);
  const pad = value => String(value).padStart(2, "0");

  window.GFS = {
    shareUrl: url => new URL(url || location.href, location.origin).href,
    today() {
      const now = new Date();
      return [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join("-");
    },
    board: method("board"),
    score(...args) {
      // The upstream pulse call records telemetry and has no product result.
      if (args[0] === "pulse") return Promise.resolve();
      return call("score", args);
    },
    rec: {
      scope: id => "rec:" + id,
      create: method("rec.create"),
      get: method("rec.get"),
      ownerKey: method("rec.ownerKey"),
      claimOwner: method("rec.claimOwner"),
      remove: method("rec.remove"),
      removeEntry: method("rec.removeEntry"),
      report: method("rec.report"),
    },
  };
})();
