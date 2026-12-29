(() => {
  const pending = new Map();
  let nextId = 1;

  function receive(raw) {
    let message;
    try { message = JSON.parse(raw); } catch { return; }
    const id = message.id ?? message.Id;
    if (!pending.has(id)) return;
    const waiter = pending.get(id);
    pending.delete(id);
    if (message.success ?? message.Success) waiter.resolve(message.data ?? message.Data);
    else waiter.reject(new Error(message.error ?? message.Error ?? "Native request failed."));
  }

  if (window.external && typeof window.external.receiveMessage === "function") {
    window.external.receiveMessage(receive);
  }

  function send(command, data = {}) {
    return new Promise((resolve, reject) => {
      if (!window.external || typeof window.external.sendMessage !== "function") {
        reject(new Error("The native C# bridge is unavailable."));
        return;
      }
      const id = String(nextId++);
      pending.set(id, { resolve, reject });
      window.external.sendMessage(JSON.stringify({ id, command, data }));
      // An upload or an open folder dialog can last as long as the user needs.
      if (!["preparePublish", "browseFolder", "installUpdate"].includes(command)) {
        window.setTimeout(() => {
          if (pending.has(id)) {
            pending.delete(id);
            reject(new Error("The native application did not respond."));
          }
        }, 120000);
      }
    });
  }

  window.DCTBridge = { send };
})();
