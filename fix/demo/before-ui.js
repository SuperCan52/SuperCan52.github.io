// DEMO, BEFORE. Page code with the faults left in on purpose. The key below is fake.
(function (root) {
  const ui = {
    checkOwner(password) {
      return password === 'muddypaws2026'; // the password is readable by anyone who opens the page code
    },
    sendConfirmation(booking) {
      const EMAIL_API_KEY = 'sk_live_FAKE_DEMO_KEY_0000'; // fake, but this is where a real one often sits
      return { to: booking.phone, key: EMAIL_API_KEY };
    },
    toDay(date) {
      return date.toISOString().split('T')[0];
    },
    row(b) {
      return '<tr><td>' + b.day + '</td><td>' + b.time + '</td><td>' + b.name + '</td><td>' + b.phone + '</td><td>' + b.service + '</td><td>£' + b.price + '</td></tr>';
    },
  };
  root.BeforeUI = ui;
  if (typeof module !== 'undefined') module.exports = ui;
})(typeof window !== 'undefined' ? window : globalThis);
