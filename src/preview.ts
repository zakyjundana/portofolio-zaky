import slides from './slides.json';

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
  if ('pitch' in doc) {
    original.textContent = 'Highlights PDF ↓';
    document.title = doc.title + ' highlights — Zaky Jundana';
    const picker = document.querySelector('select')!;
    for (const [slug, deck] of Object.entries(slides)) {
      if ('pitch' in deck) picker.add(new Option(deck.title, slug, slug === key, slug === key));
    }
    picker.onchange = () => location.assign('./preview.html?project=' + picker.value);
    picker.hidden = false;
    document.querySelector('h1')!.hidden = true;
    home.href = './index.html#decks';
    home.lastChild!.textContent = '← All decks';
  }
  original.href = './' + doc.file;
  original.download = key === 'cv' ? 'Muhammad-Zaky-Jundana-Resume.pdf' : doc.file.split('/').pop()!;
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
  const jump = document.querySelector('form')!;
  if (doc.count === 1) {
    for (const control of [prev, next, jump, nav]) control.hidden = true;
  }
  const field = jump.querySelector('input')!;
  jump.querySelector('span')!.textContent = '/ ' + doc.count;
  field.onfocus = () => field.select();
  field.onchange = () => go(Number(field.value) || page);
  jump.onsubmit = (e) => {
    e.preventDefault();
    go(Number(field.value) || page);
    field.blur();
  };
  const thumbs = Array.from({ length: doc.count }, (_, index) => {
    const thumb = document.createElement('button');
    thumb.setAttribute('aria-label', 'Page ' + (index + 1));
    thumb.innerHTML = `<img alt="" loading="lazy" ${'pitch' in doc ? 'width="107" height="60"' : ''} src="${dir}t${index + 1}.webp">`;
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
    page = Math.min(doc.count, Math.max(1, Math.trunc(n)));
    magnify(false);
    picture.alt = doc.title + ' — page ' + page + ' of ' + doc.count;
    picture.src = dir + page + '.webp';
    field.value = String(page);
    document.querySelector('output')!.textContent = picture.alt;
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
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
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
else {
  stage.innerHTML = '<p>Choose a project from the <a href="./index.html#work">portfolio ↗</a></p>';
}
