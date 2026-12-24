// The contact route is one setting. scripts/build_site.py fills it in from site/config.json.
// Left blank, the pages say when contact opens instead of showing a dead button.
window.CONTACT = { url: "mailto:adamakhtar333@gmail.com", label: "Email me" };
document.querySelectorAll('[data-contact]').forEach((el) => {
  el.innerHTML = CONTACT.url
    ? `<a class="btn" href="${CONTACT.url}">${CONTACT.label}</a>`
    : '<p><b>Opening in January 2027.</b> A contact link will appear here.</p>';
});
