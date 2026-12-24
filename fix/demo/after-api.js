// DEMO, AFTER. Same app with the faults repaired.
// "Muddy Paws" is a made-up dog groomer.
(function (root) {
  const PRICES = { 'Wash and dry': 28, 'Full groom': 46, 'Nail trim': 12 };
  const TIMES = ['09:00', '10:30', '12:00', '14:00', '15:30'];
  const reply = (status, body) => ({ status, body });
  const text = (v, max) => (typeof v === 'string' && v.trim() && v.trim().length <= max ? v.trim() : null);

  const realDay = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && new Date(d + 'T00:00:00Z').getUTCDate() === Number(d.slice(8)); // 31 February is not a day

  // store: { load(): array, save(array) }   checkPassword(text): bool   newToken(): string   today(): 'YYYY-MM-DD'
  function createAfterApi({ store, checkPassword, newToken, today }) {
    let bookings = store.load();
    const sessions = new Set();
    let wrongTries = 0;

    function makeBooking(data) {
      const name = text(data.name, 60);
      const phone = text(data.phone, 20);
      const requestId = text(data.requestId, 60);
      if (!name) return reply(400, { error: 'Please enter your name.' });
      if (!phone || !/^[\d +()]{10,20}$/.test(phone)) return reply(400, { error: 'Please enter a phone number.' });
      if (!Object.hasOwn(PRICES, data.service)) return reply(400, { error: 'Please choose a service.' });
      if (!realDay(data.day) || data.day < today()) return reply(400, { error: 'Please choose a day that has not passed.' });
      if (!TIMES.includes(data.time)) return reply(400, { error: 'Please choose a time.' });

      // The same press of the button, sent twice, gets the same answer and one booking.
      const repeat = requestId && bookings.find((b) => b.requestId === requestId);
      if (repeat) return reply(200, { booking: receipt(repeat) });
      if (bookings.some((b) => b.day === data.day && b.time === data.time)) {
        return reply(409, { error: 'That time has just been taken. Please choose another.' });
      }
      const id = bookings.reduce((max, b) => Math.max(max, b.id), 0) + 1;
      const booking = { id, name, phone, service: data.service, day: data.day, time: data.time, price: PRICES[data.service], requestId };
      store.save([...bookings, booking]);
      bookings = [...bookings, booking];
      return reply(201, { booking: receipt(booking) });
    }
    const receipt = ({ id, service, day, time, price }) => ({ id, service, day, time, price });

    return {
      handle(method, path, rawBody, headers = {}) {
        let data = {};
        if (method === 'POST') {
          try { data = JSON.parse(rawBody); } catch { return reply(400, { error: 'That request could not be read.' }); }
          if (!data || typeof data !== 'object') return reply(400, { error: 'That request could not be read.' });
        }
        if (method === 'POST' && path === '/api/bookings') return makeBooking(data);
        if (method === 'POST' && path === '/api/login') {
          if (wrongTries >= 10) return reply(429, { error: 'Too many wrong tries. Restart the app to try again.' });
          if (!checkPassword(String(data.password ?? ''))) { wrongTries++; return reply(401, { error: 'Wrong password.' }); }
          wrongTries = 0;
          const token = newToken();
          sessions.add(token);
          return reply(200, { token });
        }
        if (method === 'GET' && path === '/api/bookings') {
          if (!sessions.has(headers.token)) return reply(401, { error: 'Please log in.' });
          return reply(200, bookings.map(({ requestId, ...b }) => b));
        }
        return reply(404, { error: 'Not found' });
      },
    };
  }
  root.createAfterApi = createAfterApi;
  if (typeof module !== 'undefined') module.exports = { createAfterApi };
})(typeof window !== 'undefined' ? window : globalThis);
