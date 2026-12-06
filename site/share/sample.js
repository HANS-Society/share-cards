// HANS's helper for sample.html (SPEC.md P3): it does by hand what panel.js does when it paints (P8, P16), with
// HANS's drawings from reference/. A drawing there names its pictures and fonts by address, so that it opens on its
// own; a picture shown through <img> loads nothing, so this turns each address into a data: value first, as a page
// hands them in. No task changes this file.

const ALL = 4;
const LINK = 'https://app.joinhans.io/@';
/** What panel.js would paint for each panel: the alt, the post, the member, the lens places, the message. */
const PAINT = {
  'ada-passport-wide': { alt: 'Passport of @ada: Hansian #0003, Level 3, Founder', name: 'ada', n: ALL, k: 0,
    post: 'My passport in @hanssociety: Hansian #0003, Level 3, Founder.' },
  'ada-badge-square': { alt: '@ada earned the Factory top 3 I badge', name: 'ada', n: ALL, k: 1,
    post: 'I earned the Factory top 3 I badge in @hanssociety.', said: 'Link copied' },
  'otto99-passport-wide': { alt: 'Passport of @otto99: Level 0, Visitor', name: 'otto99', n: 1, k: 0,
    post: 'My passport in @hanssociety: Level 0, Visitor.' },
  'kenji_m-rank-square': { alt: '@kenji_m is #3 on the HANS Society leaderboard', name: 'kenji_m', n: ALL, k: 3,
    post: 'I\'m #3 on the @hanssociety leaderboard.', busy: true },
};

/** The file at `url` as a data: value. */
async function dataOf(url) {
  const answer = await fetch(url);
  if (!answer.ok) throw new Error(`could not load ${url}`);
  const blob = await answer.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(String(reader.result)));
    reader.addEventListener('error', () => reject(new Error(`could not read ${url}`)));
    reader.readAsDataURL(blob);
  });
}

/** reference/<name>.svg with every picture and font in it as a data: value. */
async function drawing(name) {
  const file = new URL(`../../reference/${name}.svg`, import.meta.url);
  let text = await (await fetch(file)).text();
  const addresses = new Set([...text.matchAll(/href="([^"]+)"|url\(([^)#][^)]*)\)/g)].map((m) => m[1] ?? m[2]));
  for (const address of addresses) {
    const value = await dataOf(new URL(address, file));
    text = text.split(address).join(value);
  }
  return text;
}

async function paint(root) {
  const name = root.getAttribute('data-ref');
  const p = PAINT[name];
  const img = root.querySelector('.scp-img');
  const pic = root.querySelector('.scp-pic');
  img.addEventListener('load', () => pic.setAttribute('data-turn', 'b'), { once: true });
  img.setAttribute('alt', p.alt);
  img.setAttribute('src', `data:image/svg+xml;charset=utf-8,${encodeURIComponent(await drawing(name))}`);
  const post = new URL('https://x.com/intent/post');
  post.searchParams.set('text', p.post);
  post.searchParams.set('url', LINK + p.name);
  root.querySelector('.scp-post').setAttribute('href', post.href);
  root.querySelector('.scp-kinds').style.setProperty('--scp-n', String(p.n));
  root.querySelector('.scp-kinds').style.setProperty('--scp-k', String(p.k));
  root.querySelector('.scp-sizes').style.setProperty('--scp-k', name.endsWith('square') ? '1' : '0');
  if (p.said) root.querySelector('.scp-said').textContent = p.said;
  if (p.busy) root.querySelector('.scp-down').setAttribute('aria-busy', 'true');
}

for (const root of document.querySelectorAll('.scp[data-ref]')) {
  paint(root).catch(() => {
    document.getElementById('note').textContent = 'A picture could not load: look at the page served, not as a file.';
  });
}
