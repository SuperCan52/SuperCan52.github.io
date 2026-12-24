// Runs either version inside the page, so the demo works with no server (GitHub Pages, or opened as a file).
// When server.js serves the page it sets window.SERVER = true and real requests are used instead.
(function () {
  const DEMO_PASSWORD = 'let-me-in'; // shown on the page: this is a demo with made-up data
  function make(kind) {
    let saved = [];
    let down = false;
    const build = () => kind === 'before' ? createBeforeApi() : createAfterApi({
      store: { load: () => saved.slice(), save: (b) => { saved = b.slice(); } },
      checkPassword: (p) => p === DEMO_PASSWORD,
      newToken: () => crypto.randomUUID ? crypto.randomUUID() : String(Math.random()),
      today: () => AfterUI.toDay(new Date()),
    });
    let api = build();
    return {
      ui: kind === 'before' ? window.BeforeUI : window.AfterUI,
      password: DEMO_PASSWORD,
      async call(method, path, body, headers) {
        if (down) return null;
        try { return JSON.parse(JSON.stringify(api.handle(method, path, body, headers))); }
        catch { down = true; return null; } // an uncaught error stops the real server too (see check.js)
      },
      async restart() { down = false; api = build(); },
    };
  }
  function overHttp() {
    return {
      async call(method, path, body, headers = {}) {
        try {
          const r = await fetch(path, { method, body, headers: headers.token ? { authorization: 'Bearer ' + headers.token } : {} });
          return { status: r.status, body: await r.json() };
        } catch { return null; }
      },
    };
  }
  window.DemoApp = { make, open: (kind) => (window.SERVER ? overHttp() : make(kind)), DEMO_PASSWORD };
})();
