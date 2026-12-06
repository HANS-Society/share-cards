// The fixture page (SPEC.md B4): six members, each with the page's own Share button, and a press on a badge shares
// that badge. No task changes this file.
import { members } from './data/members.js';
import { APP, fonts, linkOf, shareOf } from './data/pictures.js';
import { mountShare } from './share/panel.js';

const status = document.getElementById('status');
const list = document.getElementById('members');
const say = (...parts) => status.replaceChildren(...parts);

function el(tag, className, words) {
  const e = document.createElement(tag);
  e.className = className;
  if (words) e.textContent = words;
  return e;
}

async function start() {
  let panel;
  try {
    panel = mountShare();
  } catch (error) {
    if (!String(error && error.message).startsWith('not built yet')) throw error;
    const link = el('a', '', 'share/sample.html');
    link.href = 'share/sample.html';
    say('The panel is not built yet. Until it is, ', link, ' shows it by hand.');
    return;
  }
  say('Loading the pictures.');
  const stand = { value: false };
  const fontValues = await fonts();
  for (const member of members) {
    const share = await shareOf(member, fontValues, stand);
    const link = linkOf(member.name);
    const row = el('li', 'demo-row');
    const pic = el('img', 'demo-pic');
    pic.src = member.image ? APP + member.image : `${APP}/assets/explore/hansian-silhouette.png`;
    pic.alt = '';
    const badges = el('div', 'demo-badges');
    for (const b of member.badges.slice(0, 4)) {
      const button = el('button', 'demo-badge');
      button.type = 'button';
      button.setAttribute('aria-label', 'Share this badge');
      const img = el('img', '');
      img.src = `art/badges/${b.id}.svg`;
      img.alt = '';
      button.append(img);
      button.addEventListener('click', () => panel.open({ share, link, kind: 'badge', badge: b.id }));
      badges.append(button);
    }
    const shareButton = el('button', 'demo-share', 'Share');
    shareButton.type = 'button';
    shareButton.addEventListener('click', () => panel.open({ share, link }));
    row.append(pic, el('span', 'demo-name', `@${member.name}`), badges, shareButton);
    list.append(row);
  }
  const notes = [];
  if (stand.value) notes.push('A picture could not load: the stand-in silhouette shows in its place.');
  if (!fontValues.display || !fontValues.body) notes.push('A font could not load: the pictures use this computer\'s.');
  notes.push('The profile link is a stand-in until HANS makes profile links.');
  say(notes.join(' '));
}

start();
