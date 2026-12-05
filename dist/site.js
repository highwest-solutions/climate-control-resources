const header = document.querySelector('header');
const nav = header.querySelector('nav');
const toggle = header.querySelector('.menu-toggle');
const drawer = header.querySelector('dialog');
const back = drawer.querySelector('.menu-back');
const mobile = matchMedia('(max-width: 700px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
header.classList.add('has-drawer');

toggle.addEventListener('click', () => {
  drawer.append(nav);
  drawer.showModal();
  toggle.setAttribute('aria-expanded', 'true');
  back.focus();
});
function closeMenu() {
  if (drawer.open) drawer.close();
}
drawer.addEventListener('close', () => {
  header.insertBefore(nav, toggle);
  toggle.setAttribute('aria-expanded', 'false');
  if (mobile.matches) toggle.focus({preventScroll: true});
});
back.addEventListener('click', closeMenu);
drawer.addEventListener('click', event => {
  if (event.target.closest('a') || event.clientX < drawer.getBoundingClientRect().left) closeMenu();
});
mobile.addEventListener('change', closeMenu);

// Draw the existing flame paths directly. Some browsers cache animated SVG patterns as still images.
const flames = document.querySelector('.hero-flames');
if (flames) {
  const pattern = flames.querySelector('pattern');
  const tiles = Array.from(pattern.querySelectorAll('use'));
  const tileWidth = Number(pattern.getAttribute('width'));
  const namespace = 'http://www.w3.org/2000/svg';
  const layer = document.createElementNS(namespace, 'g');
  flames.append(layer);
  function drawFlames() {
    layer.replaceChildren();
    const width = flames.getBoundingClientRect().width;
    for (let offset = 0; offset < width; offset += tileWidth) {
      const row = document.createElementNS(namespace, 'g');
      row.setAttribute('transform', 'translate(' + offset + ')');
      tiles.forEach((tile, index) => {
        const source = flames.querySelector(tile.getAttribute('href'));
        const group = source.cloneNode(true);
        group.removeAttribute('id');
        group.setAttribute('transform', tile.getAttribute('transform'));
        const path = group.querySelector('path');
        if (!reducedMotion.matches) {
          const rest = path.getAttribute('d');
          const lean = rest.replace('23 4C19 16', '29 7C23 18').replace('66 14C61 25', '62 11C57 24').replace('108 9C101 21', '114 12C105 22');
          const curl = rest.replace('23 4C19 16', '18 8C14 18').replace('66 14C61 25', '71 16C65 26').replace('108 9C101 21', '103 6C97 19');
          const motion = document.createElementNS(namespace, 'animate');
          motion.setAttribute('attributeName', 'd');
          motion.setAttribute('values', [rest, lean, rest, curl, rest].join(';'));
          motion.setAttribute('dur', (1.9 + index % 4 * .25) + 's');
          motion.setAttribute('begin', (-index * .39) + 's');
          motion.setAttribute('repeatCount', 'indefinite');
          motion.setAttribute('calcMode', 'spline');
          motion.setAttribute('keySplines', Array(4).fill('.42 0 .58 1').join(';'));
          path.append(motion);
        }
        row.append(group);
      });
      layer.append(row);
    }
    const base = pattern.lastElementChild.cloneNode();
    base.setAttribute('width', '100%');
    layer.append(base);
    flames.querySelector(':scope > rect').style.display = 'none';
  }
  new ResizeObserver(drawFlames).observe(flames);
  reducedMotion.addEventListener('change', drawFlames);
}
