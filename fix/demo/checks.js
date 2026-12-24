// The same ten checks run against the broken and the repaired app.
// app = { call(method, path, body, headers) -> {status, body} or null if the app is down, restart(), ui, password }
(function (root) {
  const good = (extra) => ({ name: 'Test Customer', phone: '01632 960123', service: 'Full groom', day: '2099-06-14', time: '10:30', price: 46, ...extra });
  const post = (app, body) => app.call('POST', '/api/bookings', JSON.stringify(body));
  // What the owner can see. The broken app needs no login, the repaired one does.
  async function ownerList(app) {
    const login = await app.call('POST', '/api/login', JSON.stringify({ password: app.password }));
    const r = await app.call('GET', '/api/bookings', undefined, { token: login && login.body && login.body.token });
    return r && Array.isArray(r.body) ? r.body : [];
  }
  const pageCode = (app) => Object.values(app.ui).map(String).join('\n');

  // Each run() returns true when the app behaves properly.
  const CHECKS = [
    { id: 1, level: 'Urgent', title: 'Strangers can read every customer’s name and phone number',
      run: async (app) => { await post(app, good()); const r = await app.call('GET', '/api/bookings'); return r.status === 401; } },
    { id: 2, level: 'Urgent', title: 'The owner’s password is written in the page code',
      run: async (app) => !/password === '/.test(pageCode(app)) },
    { id: 3, level: 'Urgent', title: 'A secret key for the email service is in the page code',
      run: async (app) => !/sk_live_/.test(pageCode(app)) },
    { id: 4, level: 'Urgent', title: 'A customer can set their own price',
      run: async (app) => { await post(app, good({ price: 1 })); const l = await ownerList(app); return l.length === 1 && l[0].price === 46; } },
    { id: 5, level: 'Urgent', title: 'A customer’s “name” can run code on the owner’s screen',
      run: async (app) => !app.ui.row(good({ name: '<img src=x onerror=alert(1)>' })).includes('<img') },
    { id: 6, level: 'Urgent', title: 'One garbled message stops the whole app',
      run: async (app) => { await app.call('POST', '/api/bookings', '{not json'); const r = await post(app, good()); return !!r && r.status < 300; } },
    { id: 7, level: 'Soon', title: 'Two customers can book the same slot',
      run: async (app) => { await post(app, good({ requestId: 'a' })); await post(app, good({ name: 'Second Customer', requestId: 'b' })); return (await ownerList(app)).length === 1; } },
    { id: 8, level: 'Soon', title: 'Pressing the button twice makes two bookings',
      run: async (app) => { const b = good({ requestId: 'same' }); const first = await post(app, b); const again = await post(app, b); return first.status < 300 && again.status < 300 && (await ownerList(app)).length === 1; } },
    { id: 9, level: 'Soon', title: 'In summer, bookings land on the day before',
      run: async (app) => {
        // Midnight on 14 June, British Summer Time. toISOString() turns that into 13 June.

        const uk = { getFullYear: () => 2099, getMonth: () => 5, getDate: () => 14, toISOString: () => new Date(Date.UTC(2099, 5, 13, 23)).toISOString() };
        return app.ui.toDay(uk) === '2099-06-14';
      } },
    { id: 10, level: 'Soon', title: 'Restarting the app wipes every booking',
      run: async (app) => { await post(app, good()); await app.restart(); return (await ownerList(app)).length === 1; } },
  ];
  async function runChecks(makeApp, onResult) {
    const out = [];
    for (const c of CHECKS) {
      const app = await makeApp(); // fresh copy each time so checks cannot affect each other
      let ok = false;
      try { ok = await c.run(app); } catch { ok = false; }
      if (app.close) await app.close();
      out.push({ id: c.id, title: c.title, level: c.level, ok });
      if (onResult) onResult(c.id, ok);
    }
    return out;
  }
  root.RescueChecks = { CHECKS, runChecks };
  if (typeof module !== 'undefined') module.exports = { CHECKS, runChecks };
})(typeof window !== 'undefined' ? window : globalThis);
