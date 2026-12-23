import './theme';
import {track} from './analytics';

const filters = document.querySelector<HTMLElement>('.filters')!;
const buttons = filters.querySelectorAll('button');
const products = document.querySelectorAll<HTMLElement>('.product');
filters.hidden = false;
buttons.forEach(button => button.onclick = () => {
  const group = button.dataset.filter!;
  buttons.forEach(b => b.setAttribute('aria-pressed', String(button === b)));
  let total = 0;
  products.forEach(item => {
    item.hidden = group !== 'All' && !item.dataset.group!.split(' ').includes(group);
    if (!item.hidden) total++;
  });
  document.getElementById('count')!.textContent = String(total).padStart(2, '0');
});

// Fixed-light turntables rendered from the original scenes. Only fetch extra angles on interaction.
const models = [['agent','AI Agent'], ['wallet','Wallet'], ['chip','AI Chip']];
const stage = document.querySelector<HTMLElement>('.turn')!;
const image = document.querySelector<HTMLImageElement>('#model')!;
const frames = 48;
let model = 0;
let angle = 0;
let drag: { id:number; x:number; start:number } | undefined;
const src = (n:number) => new URL('./store/' + models[model][0] + '/' + n + '.webp', document.baseURI).href;
const cache = new Map<string, HTMLImageElement>();
function fetchFrame(n:number) {
  const url = src(n);
  if (!cache.has(url)) {
    const frame = new Image();
    cache.set(url, frame);
    frame.onload = () => {
      if (src(angle) === url) image.src = url;
    };
    frame.onerror = () => cache.delete(url);
    frame.src = url;
  }
  return cache.get(url)!;
}
let lastRotation = -Infinity;
function rotate(n:number, method?: string) {
  if (method && angle !== ((Math.round(n) % frames) + frames) % frames) {
    const now = performance.now();
    if (now - lastRotation > 1200) track('preview_3d', models[model][0], method);
    lastRotation = now;
  }
  angle = ((Math.round(n) % frames) + frames) % frames;
  const current = fetchFrame(angle);
  if (current.naturalWidth) image.src = current.src;
  stage.setAttribute('aria-valuenow', String(angle));
  stage.setAttribute('aria-valuetext', angle * 360 / frames + ' degrees');
  for (let i = 1; i <= 3; i++) {
    fetchFrame((angle + i) % frames);
    fetchFrame((angle - i + frames) % frames);
  }
}
function change(step:number) {
  model = (model + step + models.length) % models.length;
  document.getElementById('caption')!.textContent = '0' + (model + 1) + ' / ' + models[model][1];
  stage.setAttribute('aria-label','Rotate ' + models[model][1]);
  lastRotation = -Infinity;
  track('preview_3d', models[model][0], 'switch');
  rotate(0);
}
document.getElementById('prev')!.onclick = () => change(-1);
document.getElementById('next')!.onclick = () => change(1);
stage.onpointerdown = e => {
  if (!e.isPrimary || e.button !== 0) return;
  stage.setPointerCapture(e.pointerId);
  drag = { id:e.pointerId, x:e.clientX, start:angle };
  rotate(angle);
};
stage.onpointermove = e => {
  if (drag?.id === e.pointerId) rotate(drag.start + (e.clientX - drag.x) * frames / stage.clientWidth, 'drag');
};
stage.onlostpointercapture = e => { if (drag?.id === e.pointerId) drag = undefined; };
stage.ondblclick = () => rotate(0, 'reset');
stage.onkeydown = e => {
  const keys: Record<string, number> = {ArrowLeft:angle-1,ArrowDown:angle-1,ArrowRight:angle+1,ArrowUp:angle+1,Home:0,End:frames-1};
  if (Object.hasOwn(keys,e.key)) {
    e.preventDefault();
    rotate(keys[e.key], 'keyboard');
  }
};
