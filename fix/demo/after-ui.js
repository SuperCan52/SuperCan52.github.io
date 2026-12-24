// DEMO, AFTER. The password check and the email key have moved to the server.
(function (root) {
  const safe = (v) => String(v).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const two = (n) => String(n).padStart(2, '0');
  const ui = {
    toDay(date) {
      return date.getFullYear() + '-' + two(date.getMonth() + 1) + '-' + two(date.getDate());
    },
    row(b) {
      return '<tr>' + [b.day, b.time, b.name, b.phone, b.service, '£' + b.price].map((v) => '<td>' + safe(v) + '</td>').join('') + '</tr>';
    },
  };
  root.AfterUI = ui;
  if (typeof module !== 'undefined') module.exports = ui;
})(typeof window !== 'undefined' ? window : globalThis);
