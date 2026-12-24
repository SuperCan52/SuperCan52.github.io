// DEMO, BEFORE. The faults in this file are left in on purpose. Do not copy it.
// "Muddy Paws" is a made-up dog groomer. Nothing here is a real business or a real key.
(function (root) {
  function createBeforeApi() {
    let bookings = []; // kept in memory only
    let nextId = 1;
    return {
      handle(method, path, rawBody) {
        if (method === 'GET' && path === '/api/bookings') {
          return { status: 200, body: bookings };
        }
        if (method === 'POST' && path === '/api/bookings') {
          const data = JSON.parse(rawBody);
          const booking = { id: nextId++, name: data.name, phone: data.phone, service: data.service, day: data.day, time: data.time, price: data.price };
          bookings.push(booking);
          return { status: 200, body: { success: true, booking } };
        }
        return { status: 404, body: { error: 'Not found' } };
      },
    };
  }
  root.createBeforeApi = createBeforeApi;
  if (typeof module !== 'undefined') module.exports = { createBeforeApi };
})(typeof window !== 'undefined' ? window : globalThis);
