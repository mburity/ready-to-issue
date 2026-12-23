import { openBuilding } from './app.js';
import { openHome } from './home.js';

const $ = id => document.getElementById(id);

function route() {
  const building = location.hash === '#/superior-lofts';
  $('home').hidden = building;
  $('building').hidden = !building;
  document.body.dataset.page = building ? 'building' : 'home';
  document.title = building ? 'Superior Lofts | Ready to Issue' : 'Ready to Issue';
  scrollTo(0, 0);
  if (building) openBuilding(); else openHome();
}
addEventListener('hashchange', route);
route();
