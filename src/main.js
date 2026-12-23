import { openBuilding, SITES } from './app.js';
import { openHome } from './home.js';

const $ = id => document.getElementById(id);

function route() {
  const id = location.hash.slice(2), site = Object.hasOwn(SITES, id) ? SITES[id] : null;
  $('home').hidden = !!site;
  $('building').hidden = !site;
  document.body.dataset.page = site ? 'building' : 'home';
  document.title = site ? `${site.name.replace('&amp;', '&')} | Ready to Issue` : 'Ready to Issue';
  scrollTo(0, 0);
  if (site) openBuilding(id); else openHome();
}
addEventListener('hashchange', route);
route();

// A tab left open, or a page the browser kept, may be older than the published site. Load the new one once.
const stamped = html => html.match(/main\.js\?v=(\w+)/)?.[1];
const mine = new URL(import.meta.url).searchParams.get('v');
async function refresh() {
  if (document.hidden) return;
  try {
    const now = stamped(await (await fetch('index.html', { cache: 'no-store' })).text());
    if (!mine || !now || now === mine || sessionStorage.getItem('ready-to-issue:version') === now) return;
    sessionStorage.setItem('ready-to-issue:version', now);
    await fetch(location.pathname, { cache: 'reload' });
    location.reload();
  } catch { /* offline: keep the page as it is */ }
}
addEventListener('visibilitychange', refresh);
refresh();
