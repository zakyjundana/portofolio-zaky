import slides from './slides.json';
import drive from './drive.json';

const params = new URLSearchParams(location.search);
const key = params.get('project') ?? '';
const stage = document.querySelector<HTMLElement>('.stage')!;
const original = document.querySelector<HTMLAnchorElement>('#original')!;
const home = document.querySelector<HTMLAnchorElement>('.home')!;
const button = (id: string) => document.querySelector<HTMLButtonElement>('#' + id)!;

function title(name: string) {
  document.title = name + ' — Zaky Jundana';
  document.querySelector('h1')!.textContent = name;
  original.hidden = false;
}

function showSlides(doc: typeof slides.element) {
  title(doc.title);
  if (key === 'cv') home.href = './index.html#about';
  original.href = './' + doc.file;
  original.download = doc.file;
  document.querySelector<HTMLElement>('.tools')!.hidden = false;
  const dir = './slides/' + key + '/';
  const nav = document.querySelector('nav')!;
  const prev = button('prev'),
    next = button('next'),
    zoom = button('zoom'),
    full = button('full');
  const picture = new Image();
  picture.draggable = false;
  stage.append(picture);
  const error = document.createElement('p');
  error.hidden = true;
  error.innerHTML = 'This page couldn’t load. <a href="./' + doc.file + '">Open the PDF ↗</a>';
  stage.append(error);
  picture.onerror = () => {
    picture.hidden = true;
    error.hidden = false;
  };
  picture.onload = () => {
    picture.hidden = false;
    error.hidden = true;
  };
  let page = 1;
  const thumbs = Array.from({ length: doc.count }, (_, index) => {
    const thumb = document.createElement('button');
    thumb.setAttribute('aria-label', 'Page ' + (index + 1));
    thumb.innerHTML = `<img alt="" src="${dir}t${index + 1}.webp">`;
    thumb.onclick = () => go(index + 1);
    nav.append(thumb);
    return thumb;
  });
  function magnify(active: boolean) {
    stage.classList.toggle('zoomed', active);
    zoom.textContent = active ? 'Fit page' : 'Zoom in';
    stage.scrollTop = stage.scrollLeft = 0;
  }
  function go(n: number) {
    page = Math.min(doc.count, Math.max(1, n));
    magnify(false);
    picture.alt = doc.title + ' — page ' + page + ' of ' + doc.count;
    picture.src = dir + page + '.webp';
    document.querySelector('output')!.textContent = page + ' / ' + doc.count;
    prev.disabled = page === 1;
    next.disabled = page === doc.count;
    thumbs.forEach((el, i) => el.setAttribute('aria-current', String(i + 1 === page)));
    thumbs[page - 1].scrollIntoView({ block: 'nearest', inline: 'center' });
    params.set('page', String(page));
    history.replaceState(null, '', '?' + params);
    if (page < doc.count) new Image().src = dir + (page + 1) + '.webp';
  }
  prev.onclick = () => go(page - 1);
  next.onclick = () => go(page + 1);
  zoom.onclick = () => magnify(!stage.classList.contains('zoomed'));
  picture.onclick = () => zoom.click();
  full.hidden = !document.fullscreenEnabled;
  full.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      full.hidden = true;
    }
  };
  document.addEventListener(
    'fullscreenchange',
    () => (full.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'),
  );
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey || stage.classList.contains('zoomed')) return;
    const keys: Record<string, number> = {
      ArrowRight: page + 1,
      ArrowLeft: page - 1,
      Home: 1,
      End: doc.count,
    };
    if (Object.hasOwn(keys, e.key)) {
      e.preventDefault();
      go(keys[e.key]);
    }
  });
  let origin: Touch | undefined;
  stage.addEventListener(
    'touchstart',
    (e) => {
      origin = e.touches.length === 1 ? e.touches[0] : undefined;
    },
    { passive: true },
  );
  stage.addEventListener(
    'touchend',
    (e) => {
      if (!origin || stage.classList.contains('zoomed')) return;
      const dx = e.changedTouches[0].clientX - origin.clientX;
      const dy = e.changedTouches[0].clientY - origin.clientY;
      origin = undefined;
      if (Math.abs(dx) > Math.max(40, Math.abs(dy))) {
        e.preventDefault();
        go(page + (dx < 0 ? 1 : -1));
      }
    },
    { passive: false },
  );
  go(parseInt(params.get('page') || '1', 10) || 1);
}

if (Object.hasOwn(slides, key)) showSlides(slides[key as keyof typeof slides]);
else if (Object.hasOwn(drive, key)) {
  const doc = drive[key as keyof typeof drive];
  title(doc.title);
  const base = 'https://drive.google.com/file/d/' + doc.id;
  original.href = base + '/view';
  original.textContent = 'Open in Drive ↗';
  const frame = document.createElement('iframe');
  frame.title = doc.title;
  frame.src = base + '/preview';
  frame.allowFullscreen = true;
  stage.append(frame);
  const nav = document.querySelector('nav')!;
  nav.setAttribute('aria-label', 'Pitch decks');
  for (const [slug, deck] of Object.entries(drive)) {
    const link = document.createElement('a');
    link.href = './preview.html?project=' + slug;
    link.textContent = deck.title;
    if (slug === key) link.setAttribute('aria-current', 'page');
    nav.append(link);
  }
  nav.querySelector('[aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
} else {
  stage.innerHTML = '<p>Choose a project from the <a href="./index.html#work">portfolio ↗</a></p>';
}
