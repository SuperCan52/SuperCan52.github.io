// The helper used on the page. Order matters: urgent, then person rules, then approved facts, then a person.
// In a real set-up an AI model picks the fact. On this page a simple word match stands in for it, so the demo is free to run.
(function (root) {
  function pick(biz, message) {
    const words = message.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter(Boolean);
    let best = null, top = 0, tie = false;
    for (const f of biz.FACTS) {
      const has = (list) => words.filter((w) => list.split(' ').includes(w)).length;
      const n = f.need && !has(f.need) ? 0 : has(f.words);
      if (n > top) { best = f; top = n; tie = false; } else if (n && n === top) tie = true;
    }
    return tie ? null : best;
  }
  function answer(biz, message) {
    if (biz.urgent && biz.urgent.test.test(message)) return { type: 'urgent', text: biz.urgent.text };
    const rule = biz.PERSON.find((r) => r.test.test(message));
    if (rule) return { type: 'person', why: rule.why };
    const f = pick(biz, message);
    return f ? { type: 'fact', id: f.id, text: f.text } : { type: 'person', why: 'I have no approved answer for it' };
  }
  root.Helper = { answer };
  if (typeof module !== 'undefined') { module.exports = { answer }; return; }

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  root.Helper.mount = function (box, ownerBox) {
    let biz, asking = null;
    box.innerHTML = `<div class="who" role="group" aria-label="Business">${Object.entries(HelperData).map(([k, b]) => `<button type="button" data-k="${k}">${b.kind[0].toUpperCase() + b.kind.slice(1)}</button>`).join('')}</div>
      <div class="log" role="log" aria-live="polite" tabindex="0" aria-label="Conversation"></div><div class="tries"></div>
      <form><input name="m" aria-label="Your message" placeholder="Type a question" autocomplete="off" maxlength="300"><button class="btn">Send</button></form>`;
    const log = box.querySelector('.log'), form = box.querySelector('form'), tries = box.querySelector('.tries');
    const say = (who, text) => { log.append(el('p', who, text)); log.scrollTop = log.scrollHeight; };
    const owner = (lines) => { if (!ownerBox) return; const d = el('div', 'msg'); lines.forEach(([a, b]) => { const p = el('p'); p.append(el('b', '', a + ': '), b); d.append(p); }); ownerBox.querySelector('.empty')?.remove(); ownerBox.append(d); };
    function start(k) {
      biz = HelperData[k]; asking = null; log.textContent = ''; say('bot', biz.hello);
      if (ownerBox) ownerBox.innerHTML = '<p class="empty">Nothing yet. Ask something the helper can’t answer.</p>';
      box.querySelectorAll('.who button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k));
      tries.textContent = '';
      biz.tries.forEach((t) => { const b = el('button', '', t); b.type = 'button'; b.onclick = () => { asking = null; send(t); }; tries.append(b); });
    }
    function send(text) {
      say('you', text);
      if (asking) {
        asking.got.push([biz.handover[asking.i][0], text]);
        asking.i++;
        if (asking.i < biz.handover.length) return say('bot', biz.handover[asking.i][1]);
        owner([['Asked', asking.q], ['Why it came to you', asking.why === 'I have no approved answer for it' ? 'no approved answer' : asking.why.replace('it’s about ', '')], ...asking.got.map(([a, b]) => [a[0].toUpperCase() + a.slice(1), b])]);
        asking = null;
        return say('bot', 'Thank you. I’ve passed that on and a person will reply. Anything else?');
      }
      const r = answer(biz, text);
      if (r.type === 'fact') return say('bot', r.text);
      if (r.type === 'urgent') { say('bot', r.text); return owner([['URGENT', text], ['Told them', 'to go outside and call the gas emergency number']]); }
      asking = { q: text, why: r.why, i: 0, got: [] };
      say('bot', `That one is for a person, because ${r.why}. I’ll pass it on. ${biz.handover[0][1]}`);
    }
    form.onsubmit = (e) => { e.preventDefault(); const t = form.m.value.trim(); if (t) { form.m.value = ''; send(t); } };
    box.querySelectorAll('.who button').forEach((b) => (b.onclick = () => start(b.dataset.k)));
    start('venue');
  };
})(typeof window !== 'undefined' ? window : globalThis);
