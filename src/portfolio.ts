import slides from './slides.json';
import './theme';
import './viewer';
const clock = document.querySelector('time')!;
const formatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Jakarta',
  hour: '2-digit',
  minute: '2-digit',
});
function tick() {
  clock.textContent = formatter.format(new Date());
}
tick();
setInterval(tick, 10000);

const posters = Array.from({ length: 6 }, (_, i) => './visual_kv_poster_pod' + (i + 1) + '.jpg');
const projects = [
  {
    name: 'Element Bike',
    type: 'Product',
    img: 'element',
    pos: '64%',
    href: './preview.html?project=element',
    description: 'Frame geometry and graphics for Element Bike Indonesia',
  },
  {
    name: 'Silver Study',
    type: '3D',
    also: 'Motion',
    img: './studies/silver.jpg',
    href: './silver.html',
    description: 'A fixed-gear bicycle, taken apart in 12 seconds',
  },
  {
    name: '#BarengCitilink',
    type: 'Art direction',
    img: './slides/citilink/3.webp',
    href: './preview.html?project=citilink&page=3',
    description: 'Agency Pitch Work · Digital campaign with Colibri Communications',
  },
  {
    name: 'FORMA',
    type: '3D',
    also: 'Product',
    img: './studies/laras.webp',
    href: './forma.html',
    description: 'The Last Light · Four furniture studies in Blender',
  },
  {
    name: 'RotFest 2023',
    type: 'Art direction',
    img: './slides/rotfest/2.webp',
    href: './preview.html?project=rotfest&page=2',
    description: 'Agency Pitch Work · From a teaser van to a tropical stage',
  },
  {
    name: 'Sela',
    type: 'Branding',
    also: 'Art direction',
    img: './studies/sela.webp',
    href: './sela.html',
    description: 'Skincare identity, packaging concept and social art direction',
  },
  {
    name: 'Daon Universe',
    type: 'Motion',
    also: '3D',
    img: 'crew',
    href: './work.html#characters',
    description: 'Original characters, from 2D sketches to animated office comedy',
  },
  {
    name: 'ARAS QURAN',
    type: 'Branding',
    img: './aras/sign.webp',
    href: './aras.html',
    description: 'An identity for online Quran classes, from a speech bubble to a learning kit',
  },
  {
    name: 'Make Your Bike Alive',
    type: 'Motion',
    also: '3D',
    img: 'bike',
    href: './work.html#bike',
    description: 'Three bicycles, from frame geometry to a moving freehub',
  },
  {
    name: 'FLUX 01 + 02',
    type: 'Product',
    also: '3D',
    img: './store/complete.webp',
    href: './work.html#flux',
    description: '60 Blender icons for finance and AI',
  },
  {
    name: 'Cycling Stories',
    type: 'Motion',
    img: 'cycling',
    href: './work.html#stories',
    description: 'Ten rider profiles for ABIMANA Cycling',
  },
  {
    name: 'Fieldnote',
    type: 'Motion',
    img: 'fieldnote',
    href: './work.html#fieldnote',
    description: 'Travel journal concept · UI motion design',
  },
  {
    name: 'SHIFT 01',
    type: 'Art direction',
    also: 'Motion',
    img: './store/shift.webp',
    href: './work.html#shift',
    description: 'Streetwear mockups and a vertical product film',
  },
  {
    name: '10 Races',
    type: 'Motion',
    img: '06',
    pos: 'right',
    href: './work.html#races',
    description: 'Cycling documentaries and Shorts for ABIMANA Cycling',
  },
  {
    name: 'Social Media Kit',
    type: 'Art direction',
    also: 'Branding',
    img: './social-kit/feeds/kopi-sore.jpg',
    href: './social.html',
    description: 'Café campaigns, product promos, social feeds and motion',
  },
  {
    name: 'Pods',
    type: 'Art direction',
    img: posters[1],
    href: '#posters',
    description: 'View six campaign posters',
  },
  {
    name: 'Gas Terus Asia',
    type: 'Branding',
    img: 'gas',
    href: './preview.html?project=gas',
    description: 'Brand identity and guidelines · 14 slides',
  },
  {
    name: 'U Prime',
    type: 'Branding',
    img: 'uprime',
    href: './preview.html?project=uprime',
    description: 'Visual identity system · 14 slides',
  },
  {
    name: 'The Reflection',
    type: 'Art direction',
    img: 'reflection',
    pos: '65%',
    href: './work.html#thumbnails',
    description: 'AI-generated horror concept for YouTube',
  },
  {
    name: 'Web & apps',
    type: 'Product',
    img: '',
    href: './work.html#products',
    description: 'Explore Belajar SKD, VibeShot AI and ten more projects',
  },
  {
    name: 'Pitch decks',
    type: 'Art direction',
    img: '',
    href: '#decks',
    description: 'Agency Pitch Work · Seven presentations, including Citilink × OPPO',
  },
];
type Project = (typeof projects)[number];
function artwork(p: Project, featured = false) {
  if (!p.img) return '';
  if (!featured && p.href === '#posters') {
    return posters
      .slice(0, 3)
      .map((url) => `<img loading="lazy" src="${url}" alt="">`)
      .join('');
  }
  const src = p.img.startsWith('.') ? p.img : './work/' + p.img + '.jpg';
  return `<img src="${src}" loading="${featured ? 'eager' : 'lazy'}" alt="" style="object-position:${featured ? p.pos || 'center' : 'center'}">`;
}

const fan = document.querySelector<HTMLElement>('.fan')!;
// The opening sequence follows the seven case studies in presentation mode.
const featured = projects.slice(0, 7);
const pad = (n: number) => String(n).padStart(2, '0');
const cards = featured.map((p) => {
  const card = document.createElement('a');
  card.href = p.href;
  card.className = 'print';
  card.setAttribute('aria-label', p.name + ' — ' + p.description);
  card.innerHTML = artwork(p, true) + `<div><b>${p.name}</b><span>↗</span></div>`;
  fan.append(card);
  return card;
});
let current = 0;
function move(step: number) {
  const count = cards.length;
  current = (current + step + count) % count;
  cards.forEach((card, i) => {
    const index = (i - current + count) % count;
    const offset = index > count / 2 ? index - count : index;
    card.dataset.position = String(offset);
    card.style.setProperty('--i', String(offset));
    card.style.setProperty('--d', String(offset ** 2));
    card.style.zIndex = String(4 - Math.abs(offset));
    card.inert = Math.abs(offset) > 2;
    card.tabIndex = offset === 0 ? 0 : -1;
  });
  document.querySelector('.controls output')!.innerHTML =
    `<span>${pad(current + 1)}</span> / ${pad(count)}<em>${featured[current].name}</em>`;
}
move(0);
const controls = document.querySelectorAll<HTMLButtonElement>('.controls button');
controls[0].onclick = () => move(-1);
controls[1].onclick = () => move(1);
document.querySelector('.cover')!.addEventListener('keydown', (event) => {
  if (!(event instanceof KeyboardEvent) || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  if (fan.contains(document.activeElement)) fan.focus({ preventScroll: true });
  move(event.key === 'ArrowLeft' ? -1 : 1);
});
let startX = 0,
  startY = 0,
  dragging = false;
fan.addEventListener('pointerdown', (e) => {
  startX = e.clientX;
  startY = e.clientY;
  dragging = true;
});
fan.addEventListener('dragstart', (e) => e.preventDefault());
window.addEventListener('pointercancel', () => (dragging = false));
window.addEventListener('pointerup', (e) => {
  if (!dragging) return;
  dragging = false;
  const dx = e.clientX - startX;
  if (Math.abs(dx) > Math.max(35, Math.abs(e.clientY - startY))) {
    move(dx < 0 ? 1 : -1);
    const block = (click: MouseEvent) => {
      click.preventDefault();
      click.stopPropagation();
    };
    fan.addEventListener('click', block, { capture: true, once: true });
    setTimeout(() => fan.removeEventListener('click', block, true), 250);
  }
});

const gallery = document.querySelector<HTMLElement>('.projects')!;
const filters = document.querySelector<HTMLElement>('.filters')!;
const buttons = ['All', '3D', 'Product', 'Art direction', 'Branding', 'Motion'].map((type) => {
  const button = document.createElement('button');
  button.textContent = type;
  button.setAttribute('aria-controls', 'work-grid');
  button.onclick = () => {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    const visible = projects.filter((p) => type === 'All' || p.type === type || p.also === type);
    document.querySelector('.result-count')!.textContent = visible.length + ' entries';
    gallery.classList.toggle('odd', visible.filter((p) => p.img).length % 2 === 1);
    gallery.innerHTML = visible
      .map(
        (p) =>
          `<a href="${p.href}" class="${p.img ? '' : 'collection'}"><div class="frame">${artwork(p)}</div><div><h3>${p.name}</h3><p>${p.description}</p></div><span>↗</span></a>`,
      )
      .join('');
  };
  filters.append(button);
  return button;
});
buttons[0].click();
const views = document.querySelectorAll<HTMLButtonElement>('.views button');
views.forEach(
  (button, i) =>
    (button.onclick = () => {
      gallery.classList.toggle('list', i === 1);
      views.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    }),
);

const dialog = document.querySelector<HTMLDialogElement>('.collection-dialog')!;
document.addEventListener('click', (event) => {
  const link = (event.target as Element).closest('a');
  if (
    link?.classList.contains('print') &&
    matchMedia('(max-width:640px)').matches &&
    link.dataset.position !== '0'
  ) {
    event.preventDefault();
    move(Number(link.dataset.position));
    return;
  }
  if (!link || !['#decks', '#posters'].includes(link.hash) || event.defaultPrevented) return;
  event.preventDefault();
  displayCollection(link.hash === '#decks');
});
function displayCollection(showDecks: boolean) {
  dialog.classList.toggle('decks', showDecks);
  dialog.querySelector('h2')!.textContent = showDecks ? 'Agency Pitch Work' : 'Pods';
  dialog.querySelector('.contents')!.innerHTML = showDecks
    ? Object.entries(slides)
        .filter(([, doc]) => 'pitch' in doc)
        .map(
          ([slug, doc]) =>
            `<a href="./preview.html?project=${slug}"><img src="./slides/${slug}/t1.webp" alt="" width="104" height="59"><span>${doc.title} ↗<small>${doc.count} slides</small></span></a>`,
        )
        .join('')
    : posters
        .map(
          (url, i) =>
            `<a href="${url}" target="_blank" rel="noopener"><img src="${url}" alt="Pods campaign poster ${i + 1}"></a>`,
        )
        .join('');
  if (dialog.open) return;
  dialog.showModal();
  dialog.scrollTop = 0;
}
if (['#decks', '#posters'].includes(location.hash)) displayCollection(location.hash === '#decks');
dialog.addEventListener('close', () => {
  if (['#decks', '#posters'].includes(location.hash)) {
    history.replaceState(null, '', '#work');
    document.getElementById('work')?.scrollIntoView();
  }
});
dialog.querySelector('button')!.onclick = () => dialog.close();
dialog.addEventListener('click', (e) => {
  const bounds = dialog.getBoundingClientRect();
  if (
    e.clientX < bounds.left ||
    e.clientX > bounds.right ||
    e.clientY < bounds.top ||
    e.clientY > bounds.bottom
  )
    dialog.close();
});

const form = document.querySelector('form')!;
form.onsubmit = (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const subject = encodeURIComponent('Portfolio inquiry from ' + data.get('name'));
  const body = encodeURIComponent(['message', 'name', 'email'].map((k) => data.get(k)).join('\n\n'));
  form.querySelector('p')!.textContent =
    'Send the draft in your email app or email zakyjundana@gmail.com directly.';
  location.href = 'mailto:zakyjundana@gmail.com?subject=' + subject + '&body=' + body;
};
