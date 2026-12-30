/* Small things on both pages: the email button, the choices in the contact form, and the sound button. */
const $ = id => document.getElementById(id);
if ($('needs')) $('needs').addEventListener('change', () => {
  const picked = [...document.querySelectorAll('#needs input:checked')].map(i => `- ${i.value}`);
  const body = picked.length ? `Hi Pawan,\n\n${picked.join('\n')}\n\nHere is my song:\n` : '';
  $('send').href = `mailto:${$('email').textContent}?subject=${encodeURIComponent('A song for PT Production')}${body ? `&body=${encodeURIComponent(body)}` : ''}`;
});
// a package button also ticks the package in the contact part
document.querySelectorAll('[data-pick]').forEach(a => a.addEventListener('click', () => { const i = document.querySelector(`#needs input[data-package="${a.dataset.pick}"]`); if (i) { i.checked = true; i.dispatchEvent(new Event('change', { bubbles: true })); } }));
$('copy').addEventListener('click', async () => {
  const b = $('copy');
  try { await navigator.clipboard.writeText($('email').textContent); b.textContent = 'Copied'; }
  catch { b.textContent = 'Select the address to copy it'; }
  setTimeout(() => { b.textContent = 'Copy address'; }, 2500);
});
if (window.music && $('sound')) { $('sound').hidden = false; $('sound').addEventListener('click', () => { const on = window.music.toggle(); $('sound').textContent = on ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', on); }); }
// drawings that draw themselves when you reach them
const seen = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); } }), { threshold: 0.35 });
document.querySelectorAll('.credit, .pack').forEach(e => seen.observe(e));
