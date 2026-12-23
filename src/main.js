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
