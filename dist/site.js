const toggle = document.querySelector('.menu-toggle');
const drawer = document.querySelector('#mobile-menu');
const panel = drawer.querySelector('.menu-panel');
const back = drawer.querySelector('.menu-back');
const mobile = matchMedia('(max-width: 900px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let slide;

toggle.addEventListener('click', () => {
  if (drawer.open) return;
  drawer.showModal();
  toggle.setAttribute('aria-expanded', 'true');
  back.focus({preventScroll:true});
  if (!reducedMotion.matches) {
    slide = panel.animate(
      [{transform:'translate3d(100%,0,0)'}, {transform:'translate3d(0,0,0)'}],
      {duration:260, easing:'cubic-bezier(.25,.7,.25,1)', fill:'both'}
    );
  }
  drawer.classList.add('menu-visible');
});

function closeMenu() {
  if (!drawer.open) return;
  drawer.classList.remove('menu-visible');
  if (!slide || !mobile.matches || reducedMotion.matches) {
    drawer.close();
    return;
  }
  if (slide.playbackRate < 0) return;
  // Reverse the entrance from its current frame, including during a quick tap.
  slide.reverse();
  slide.onfinish = () => drawer.close();
}

back.addEventListener('click', closeMenu);
drawer.addEventListener('cancel', event => {
  event.preventDefault();
  closeMenu();
});
drawer.addEventListener('click', event => {
  if (event.target === drawer || event.target.closest('a')) closeMenu();
});
drawer.addEventListener('close', () => {
  slide?.cancel();
  slide = undefined;
  drawer.classList.remove('menu-visible');
  toggle.setAttribute('aria-expanded', 'false');
  if (mobile.matches) toggle.focus({preventScroll:true});
});
mobile.addEventListener('change', () => { if (!mobile.matches) closeMenu(); });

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
