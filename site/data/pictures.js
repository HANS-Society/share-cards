// The page's own helpers (SPEC.md B4, B5): it fetches the pictures and the two fonts and hands them to the panel as
// data: values, as HANS's pages will. The share modules never fetch anything. No task changes this file.

export const APP = 'https://app.joinhans.io';

/** The file at `url` as a data: value of its own type: `data:image/webp;base64,…`. */
export async function dataOf(url) {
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

/** The two fonts as data: values, or null for each that could not load (the picture then uses the computer's). */
export async function fonts() {
  const one = (file) => dataOf(`${APP}/assets/fonts/${file}`).catch(() => null);
  const [display, body] = await Promise.all([one('unbounded-latin.woff2'), one('space-grotesk-latin.woff2')]);
  return { display, body };
}

/**
 * A member's share record (SPEC.md R1) from `site/data/members.js`: their Hansian's picture (the site's anonymous
 * Hansian when they have none), their level and residency icons and their badges, all as data: values. `stand` is
 * set to true when a picture could not load and the stand-in silhouette took its place.
 */
export async function shareOf(member, fontValues, stand) {
  const icon = ['founder', 'citizen'].includes(member.status) ? member.status : member.residency;
  const portrait = member.image ? APP + member.image : `${APP}/assets/explore/hansian-silhouette.png`;
  const picture = await dataOf(portrait).catch(() => {
    stand.value = true;
    return dataOf('art/silhouette.svg');
  });
  const badges = await Promise.all(member.badges.map(async (b) => ({
    id: b.id, tier: b.tier, picture: await dataOf(`art/badges/${b.id}.svg`),
  })));
  return {
    name: member.name, hansian: member.hansian, level: member.level, residency: member.residency,
    status: member.status, testNetwork: member.testNetwork, picture,
    levelIcon: await dataOf(`art/levels/level-${member.level}.svg`),
    residencyIcon: await dataOf(`art/residency/${icon}.svg`),
    badges, payout: member.payout, rank: member.rank, fonts: fontValues,
  };
}

/** A stand-in for the member's profile link, until HANS makes profile links (SPEC.md B4). */
export const linkOf = (name) => `${APP}/@${name}`;
