{
/* VIDEOS
   Each list fills the part of the page with the same name.
   To add one, save its thumbnail in the images folder and copy a line below.
   "id" is the part of the YouTube address after v= */
const videos = {
 'cabo-videos': [
  { id: 'EtSJwgdyj_Y', title: 'The Dream Home Hidden Inside a Mountain', note: 'El Pedregal', image: 'cabo-pedregal.jpg' },
  { id: 'wADl_2Dswv4', title: 'The Home With 26-Foot Doors That Disappear', note: 'Cabo San Lucas', image: 'cabo-doors.jpg' },
  { id: 'HreSgUPSl8s', title: 'A 4-Bedroom Penthouse With El Arco Views', note: 'Cabo San Lucas', image: 'cabo-penthouse.jpg' },
  { id: 'mYIZ5ECewjw', title: 'A Boutique Condo With a Private Rooftop', note: 'East Cape', image: 'cabo-rooftop.jpg' },
  { id: '35g6ZBt6qaY', title: 'A Luxury Penthouse in a Prime Location', note: 'Cabo San Lucas', image: 'cabo-terrace.jpg' },
  { id: '5Zk26hjYGDs', title: 'What $975K Gets You on Médano Beach', note: 'Médano Beach', image: 'cabo-beach.jpg' },
 ],
 'core-videos': [
  { id: 'RWMAWncfzYU', title: 'Detective in Movies Be Like', note: 'Short film', image: 'core-detective.jpg' },
  { id: '4SydCFVASqM', title: 'The Last Student', note: 'Short film', image: 'core-last-student.jpg' },
  { id: 'EIV2n00y_5g', title: 'Online Shopping Experience', note: 'Sponsored comedy sketch', image: 'core-shopping.jpg' },
 ],
 'creative-videos': [
  { id: 'Gh-IBWXGACg', title: 'Kehi Mitho Baat Gara', note: '1.4M views', image: 'karaoke-kehi-mitho.jpg' },
  { id: 'kpAQf2SR2sk', title: 'Samjhana Haru Lai', note: '531K views', image: 'karaoke-samjhana.jpg' },
  { id: 'GKe3q59983Q', title: 'Aankhama Timilai', note: '405K views', image: 'karaoke-aankhama.jpg' },
 ],
 'videos': [
  { id: 'SZa6X_uWkIQ', title: 'Basics of Claude Code and Claude Cowork', note: '112K views', image: 'yt-claude.jpg' },
  { id: 'CYlwaFFNwSc', title: 'The Truth About YouTube Algorithm 2026', note: '71K views', image: 'yt-gemini.jpg' },
  { id: 'uHoD_jKhixc', title: 'Why Real Estate Agents Fail at YouTube Strategy 2026', note: '51K views', image: 'yt-listings.jpg' },
  { id: 'J7kTvDzEoPI', title: 'The Power of Pressing Record', note: '11K views', image: 'yt-record.jpg' },
  { id: '4boAPf4_VUM', title: 'Real Estate YouTube Strategy, Say This in Your First 30 Seconds', note: 'New in December 2026', image: 'yt-keywords.jpg' },
  { id: 'OyeEYypk304', title: 'The Real Estate YouTube Strategy 99% of Agents Ignore', note: 'New in December 2026', image: 'yt-first.jpg' },
 ],
};

/* DESIGNS
   "columns" is how much of the 12-column row a picture takes.
   Two pictures side by side line up when they have the same "height". */
const designs = [
  { title: 'Double exposure', text: 'photo art', image: 'double-exposure.jpg', columns: 7, height: 'clamp(240px, 36vw, 540px)' },
  { title: 'Fighting Lillie', text: 'watercolor portrait', image: 'lillie-watercolor.jpg', columns: 5, height: 'clamp(240px, 36vw, 540px)' },
  { title: 'Vanlife', text: 'YouTube banner', image: 'vanlife-banner.jpg', columns: 12, height: 'auto' },
  { title: 'Travel guide', text: 'website cover', image: 'travel-guide.jpg', columns: 7, height: 'clamp(160px, 20.5vw, 310px)' },
  { title: 'Inside the Mastermind', text: 'thumbnail', image: 'mastermind-thumbnail.jpg', columns: 5, height: 'clamp(160px, 20.5vw, 310px)' },
];

const $ = id => document.getElementById(id);
function make(tag, props = {}, ...children) {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...children);
  return el;
}

for (const [place, list] of Object.entries(videos)) for (const v of $(place) ? list : []) {
  $(place).append(make('a', { href: `https://www.youtube.com/watch?v=${v.id}` },
    make('span', {}, make('img', { src: `images/${v.image}`, alt: '', loading: 'lazy' })),
    make('h3', { textContent: v.title }),
    make('p', { textContent: v.note })));
}

for (const d of $('gallery') ? designs : []) {
  const img = make('img', { src: `images/${d.image}`, alt: `${d.title}, ${d.text}`, loading: 'lazy' });
  const open = make('button', { type: 'button', ariaLabel: `See ${d.title} larger` }, img);
  open.style.height = d.height;
  open.addEventListener('click', () => {
    $('viewer-image').src = img.src; $('viewer-image').alt = img.alt;
    $('viewer-title').textContent = d.title;
    $('viewer').showModal();
  });
  const figure = make('figure', {}, open, make('p', {}, make('strong', { textContent: d.title }), `, ${d.text}`));
  figure.style.gridColumn = `span ${d.columns}`;
  $('gallery').append(figure);
}
if ($('viewer')) $('viewer-close').addEventListener('click', () => $('viewer').close());
if ($('viewer')) $('viewer').addEventListener('click', e => { if (e.target === $('viewer')) $('viewer').close(); });

// The things a visitor ticks go into the email for them
if ($('needs')) $('needs').addEventListener('change', () => {
  const picked = [...document.querySelectorAll('#needs input:checked')].map(i => `- ${i.value}`);
  const body = picked.length ? `Hi Pawan,\n\nThis is where I am now:\n${picked.join('\n')}\n\nMy song or project: ` : 'Hi Pawan,\n\n';
  $('send').href = `mailto:${$('email').textContent}?subject=${encodeURIComponent('A song for PT Production')}&body=${encodeURIComponent(body)}`;
});

// Links to a YouTube video play it here. Links to a channel, and clicks that ask for a new tab, still go to YouTube.
document.addEventListener('click', e => {
  const link = e.target.closest('a[href*="youtube.com/watch?v="]');
  if (!link || link.id === 'theatre-link' || e.ctrlKey || e.metaKey || e.shiftKey || !$('theatre')) return;
  e.preventDefault();
  if (window.sound?.on) document.querySelector('.hear').click();
  $('theatre-link').href = link.href;
  $('theatre-screen').replaceChildren(make('iframe', { src: `https://www.youtube-nocookie.com/embed/${new URL(link.href).searchParams.get('v')}?autoplay=1&rel=0`, title: 'YouTube video', allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture', referrerPolicy: 'strict-origin-when-cross-origin' }));
  $('theatre').showModal();
});
if ($('theatre')) {
  $('theatre-close').addEventListener('click', () => $('theatre').close());
  $('theatre').addEventListener('click', e => { if (e.target === $('theatre')) $('theatre').close(); });
  $('theatre').addEventListener('close', () => $('theatre-screen').replaceChildren()); // stops the video
}

$('copy').addEventListener('click', async () => {
  const b = $('copy');
  try { await navigator.clipboard.writeText($('email').textContent); b.textContent = 'Copied'; }
  catch { b.textContent = 'Select the address to copy it'; }
  setTimeout(() => { b.textContent = 'Copy address'; }, 2000);
});
}
