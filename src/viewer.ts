import './viewer.css';
import docs from './slides.json';

type Slide = {
  title: string;
  detail: string;
  images?: string[];
  film?: 'silver' | 'roubaix' | 'daon' | 'reel';
};
function project(key: keyof typeof docs, page: number, detail: string): Slide {
  return { title: docs[key].title, detail, images: [`./slides/${key}/${page}.webp`] };
}
const work: Slide[] = [
  project('element', 2, 'Frame geometry and graphics for Element Bike.'),
  { title: 'Silver Study', detail: 'Independent 3D study of a fixed-gear bicycle · 00:12', film: 'silver' },
  project('citilink', 3, 'Agency Pitch Work · #BarengCitilink with Colibri Communications.'),
  { title: 'FORMA', detail: 'The Last Light · Furniture, lighting and material studies in Blender.', images: ['./studies/laras.webp'] },
  project('rotfest', 7, 'Agency Pitch Work · A tropical stage concept for RotFest 2023.'),
  { title: 'Sela', detail: 'Independent skincare identity and packaging concept · AI-assisted imagery.', images: ['./studies/sela.webp', './studies/serum.webp'] },
  { title: 'Daon Universe', detail: 'An original character poses for a photograph.', film: 'daon' },
  project('oppo', 3, 'Aircraft livery concept featuring artwork by Ronald Apriyan.'),
  project('semar', 6, 'A proposed social feed for the Beauty of Paris jewelry collection.'),
  project('giv', 7, 'Social content for Giv White and Giv Perfumed.'),
  project('rayspeed', 3, 'Digital campaign concept for international delivery.'),
  project('trashie', 2, 'The Take Back Bag in a product presentation for Trashie.'),
  project('gas', 13, 'Brand identity applied to stationery.'),
  project('uprime', 2, 'A visual identity for U Prime.'),
  {
    title: 'Pods',
    detail: 'Three campaign posters from the U Prime series.',
    images: [1, 2, 3].map((n) => './visual_kv_poster_pod' + n + '.jpg'),
  },
  {
    title: 'The Reflection',
    detail: 'An AI-generated horror concept for a YouTube thumbnail.',
    images: ['./work/reflection.jpg'],
  },
  {
    title: '10 Races',
    detail: 'Cycling documentary thumbnails for ABIMANA Cycling.',
    images: ['03', '04', '05', '06'].map((n) => './work/' + n + '.jpg'),
  },
  { title: 'Paris–Roubaix', detail: 'A short edit about Mathew Hayman’s return to racing.', film: 'roubaix' },
  { title: 'Web & apps', detail: 'Selected digital products.' },
];
const reel: Slide[] = [{ title: 'Portfolio reel', detail: 'Zaky Jundana', film: 'reel' }];
const cv: Slide[] = Array.from({ length: docs.cv.count }, (_, i) => ({
  title: 'Zaky Jundana',
  detail: 'Curriculum vitae',
  images: [`./slides/cv/${i + 1}.webp`],
}));
const viewer = document.querySelector<HTMLDialogElement>('#viewer')!;
const stage = viewer.querySelector<HTMLElement>('.viewer-stage')!;
const picker = viewer.querySelector('select')!;
const progress = viewer.querySelector('progress')!;
const close = viewer.querySelector<HTMLButtonElement>('.dismiss')!;
const back = viewer.querySelector<HTMLButtonElement>('.back')!;
const next = viewer.querySelector<HTMLButtonElement>('.forward')!;
const zoom = viewer.querySelector<HTMLButtonElement>('.magnify')!;
const download = viewer.querySelector('a')!;
const info = viewer.querySelector<HTMLElement>('.viewer-description')!;
const counter = viewer.querySelector('output')!;
let sequence = work;
let index = 0;

function setZoom(active: boolean) {
  stage.classList.toggle('enlarged', active);
  zoom.textContent = active ? 'Fit page' : 'Zoom in';
  stage.scrollTo(0, 0);
}
function clearStage() {
  stage.querySelector('video')?.pause();
  stage.removeAttribute('aria-busy');
  stage.replaceChildren();
}
function render(n: number) {
  if (n < 0 || n >= sequence.length) return;
  index = n;
  const slide = sequence[n];
  clearStage();
  setZoom(false);
  const isCV = sequence === cv;
  zoom.hidden = slide.images?.length !== 1;
  picker.selectedIndex = n;
  info.textContent = isCV ? 'Zaky Jundana' : slide.detail;
  counter.textContent = n + 1 + ' / ' + sequence.length;
  counter.setAttribute('aria-label', slide.title + ' — ' + (n + 1) + ' of ' + sequence.length);
  progress.value = n + 1;
  back.disabled = n === 0;
  next.disabled = n === sequence.length - 1;
  stage.dataset.layout = slide.film ? 'film' : String(slide.images?.length ?? 0);
  if (slide.images) {
    let remaining = slide.images.length;
    stage.setAttribute('aria-busy', 'true');
    function settled() {
      if (--remaining === 0 && sequence[index] === slide) stage.removeAttribute('aria-busy');
    }
    slide.images.forEach((src, i) => {
      const image = new Image();
      image.alt = isCV
        ? 'CV — page ' + (n + 1)
        : slide.title + ' — ' + slide.detail + (slide.images!.length > 1 ? ' (' + (i + 1) + ')' : '');
      image.src = src;
      image.draggable = false;
      image.onload = settled;
      image.onerror = () => {
        settled();
        const retry = document.createElement('button');
        retry.textContent = 'Retry image';
        retry.onclick = () => render(index);
        image.replaceWith(retry);
      };
      stage.append(image);
    });
    const upcoming = sequence[n + 1]?.images?.[0];
    if (upcoming) {
      const preload = new Image();
      preload.fetchPriority = 'low';
      preload.src = upcoming;
    }
  } else if (slide.film) {
    const movie = document.createElement('video');
    movie.controls = true;
    movie.playsInline = true;
    movie.preload = 'metadata';
    movie.setAttribute('aria-label', slide.title);
    const folder = slide.film === 'silver' ? './studies/' : './work/';
    movie.poster = folder + slide.film + '.jpg';
    movie.src = folder + slide.film + '.mp4';
    if (slide.film !== 'daon')
      movie.innerHTML = `<track kind="captions" srclang="en" label="English" src="${folder}${slide.film}.vtt">`;
    if (slide.film === 'reel') {
      movie.onerror = () => {
        const fallback = document.createElement('a');
        fallback.href = movie.src;
        fallback.textContent = 'Open reel in a new tab ↗';
        fallback.target = '_blank';
        fallback.rel = 'noopener';
        fallback.style.placeSelf = 'center';
        movie.replaceWith(fallback);
      };
    }
    stage.append(movie);
  } else {
    stage.innerHTML = `<div class="product-outro">
      <h2>Web &amp; apps<span>.</span></h2>
      <dl>
        <dt>Belajar SKD</dt><dd>Exam preparation</dd>
        <dt>VibeShot AI</dt><dd>Production briefs and storyboards</dd>
        <dt>CoolService</dt><dd>Technician scheduling</dd>
      </dl>
      <a href="mailto:zakyjundana@gmail.com">zakyjundana@gmail.com ↗</a>
    </div>`;
  }
}
function openViewer(slides: Slide[]) {
  sequence = slides;
  const isCV = slides === cv;
  const isReel = slides === reel;
  viewer.querySelector<HTMLElement>('.viewer-bar')!.hidden = isReel;
  viewer.classList.toggle('cv', isCV);
  viewer.querySelector('strong')!.textContent = isReel ? 'Portfolio reel' : isCV ? 'CV' : 'Presentation mode';
  download.hidden = !isCV;
  download.href = './' + docs.cv.file;
  picker.hidden = isCV;
  for (const control of [back, next, counter, progress]) control.hidden = sequence.length === 1;
  picker.replaceChildren(...sequence.map((s, i) => new Option(s.title, String(i))));
  progress.max = sequence.length;
  progress.setAttribute('aria-label', isCV ? 'CV progress' : 'Presentation progress');
  render(0);
  viewer.showModal();
  // Only start playback from a visitor's click. Direct links keep the poster.
  if (isReel && navigator.userActivation?.isActive) {
    void stage.querySelector('video')?.play().catch(() => {
      // Native controls remain available if playback is blocked.
    });
  }
}
function sync() {
  const hash = location.hash;
  if (hash === '#reel') openViewer(reel);
  else if (hash === '#cv') openViewer(cv);
  else if (hash === '#presentation') openViewer(work);
  else if (viewer.open) viewer.close();
}
document.querySelectorAll<HTMLAnchorElement>('a[aria-haspopup="dialog"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.pushState({ viewer: true }, '', link.hash);
    sync();
  });
});
function dismiss() {
  if (history.state?.viewer) history.back();
  else {
    const anchor = sequence === reel ? '#top' : sequence === cv ? '#about' : '#work';
    history.replaceState(null, '', anchor);
    viewer.close();
    document.querySelector(anchor)?.scrollIntoView();
  }
}
close.onclick = dismiss;
viewer.oncancel = (e) => {
  e.preventDefault();
  dismiss();
};
viewer.onclose = clearStage;
window.addEventListener('hashchange', sync);
picker.onchange = () => render(picker.selectedIndex);
back.onclick = () => render(index - 1);
next.onclick = () => render(index + 1);
zoom.onclick = () => setZoom(!stage.classList.contains('enlarged'));
viewer.addEventListener('keydown', (e) => {
  if (
    sequence.length === 1 ||
    e.target instanceof HTMLSelectElement ||
    e.target instanceof HTMLVideoElement ||
    e.metaKey ||
    e.ctrlKey ||
    e.altKey
  )
    return;
  if (stage.classList.contains('enlarged')) return;
  const moves: Record<string, number> = {
    ArrowLeft: index - 1,
    ArrowRight: index + 1,
    Home: 0,
    End: sequence.length - 1,
  };
  if (Object.hasOwn(moves, e.key)) {
    e.preventDefault();
    render(moves[e.key]);
  }
});
let touch: Touch | undefined;
stage.addEventListener(
  'touchstart',
  (e) => {
    touch = e.touches.length === 1 && !stage.classList.contains('enlarged') ? e.touches[0] : undefined;
  },
  { passive: true },
);
stage.addEventListener(
  'touchend',
  (e) => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    touch = undefined;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.4)) render(index + (dx > 0 ? -1 : 1));
  },
  { passive: true },
);
sync();
