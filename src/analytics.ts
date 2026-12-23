// Shared by every HTML entry. No network or event queue before opt-in.
const id = 'G-4SX61GGT8J';
const base = '/portofolio-zaky/';
const preference = 'zaky-portfolio:analytics:v1';
type Choice = 'yes' | 'no';
const ga = window as Window & { dataLayer?: IArguments[]; "ga-disable-G-4SX61GGT8J"?: boolean };
let active = false;
let initialized = false;
let ownsGa = false;
function tag(..._args: unknown[]) {
  (ga.dataLayer ??= []).push(arguments);
}

export function track(name: string, item: string, action: string) {
  if (active) tag('event', name, { send_to: id, portfolio_item: item, interaction_type: action });
}

function enable() {
  if (active) return;
  if (!document.cookie.split(';').some(c => c.trim().startsWith('_ga='))) {
    try { localStorage.setItem(preference + ':own-ga', 'yes'); } catch { /* Session only */ }
    ownsGa = true;
  }
  active = true;
  ga[`ga-disable-${id}`] = false;
  if (initialized) return;
  initialized = true;
  const url = new URL(location.href);
  const safe = new URL(location.pathname, location.origin);
  for (const key of ['utm_source','utm_medium','utm_campaign','utm_content']) {
    const value = url.searchParams.get(key);
    if (value && /^[a-z0-9_-]{1,80}$/i.test(value)) safe.searchParams.set(key, value);
  }
  tag('consent', 'default', {
    analytics_storage: 'granted', ad_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied',
  });
  tag('js', new Date());
  tag('config', id, {
    cookie_path: base, cookie_domain: 'none', cookie_prefix: 'zaky',
    allow_google_signals: false, allow_ad_personalization_signals: false,
    page_location: safe.href, page_referrer: document.referrer.split(/[?#]/)[0],
  });
  const script = document.createElement('script');
  script.async = true;
  script.referrerPolicy = 'origin';
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.append(script);
  observeProjects();
}

function observeProjects() {
  // Require one continuous second of visibility; count each project once per page.
  const items = document.querySelectorAll<HTMLElement>('#selected article[id], #races, #daon, #reflection, #products');
  const pending = new Map<Element, number>();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const el = entry.target;
      clearTimeout(pending.get(el));
      if (entry.intersectionRatio < 0.25) continue;
      pending.set(el, window.setTimeout(() => {
        if (document.hidden) return;
        track('project_view', el.id, 'visible');
        observer.unobserve(el);
      }, 1000));
    }
  }, {threshold: 0.25});
  items.forEach(el => observer.observe(el));
  const viewer = document.querySelector('.stage');
  if (viewer && location.pathname.endsWith('/preview.html')) {
    const key = new URLSearchParams(location.search).get('project');
    if (key && /^[a-z0-9_-]{1,45}$/i.test(key) && document.querySelector('#original:not([hidden])')) {
      track('project_view', key, 'viewer');
    }
  }
}

function onLink(event: MouseEvent) {
  if (!active || !(event.target instanceof Element) || (event.type === 'auxclick' && event.button !== 1)) return;
  const a = event.target.closest('a');
  if (!a) return;
  if (a.hostname === 'zakyjundana.gumroad.com') {
    const product = Array.from(document.querySelectorAll<HTMLAnchorElement>('a.product')).find(link => link.pathname === a.pathname)?.querySelector('h3')?.textContent || a.pathname.split('/')[2] || 'store';
    track('gumroad_click', product, a.classList.contains('product') ? 'catalog' : a.closest('footer') ? 'footer' : 'hero');
  } else if (a.protocol === 'mailto:' || a.hash === '#contact') {
    track('contact_click', 'contact', a.protocol === 'mailto:' ? 'email' : 'cta');
  } else if (a.hostname === 'youtu.be' || a.hostname === 'www.youtube.com') {
    track('youtube_click', a.pathname.slice(1), a.closest('article,section')?.id || 'link');
  } else if (a.closest('.projects,.fan')) {
    const name = a.querySelector('h3,b')?.textContent;
    if (name) track('project_click', name, a.closest('.fan') ? 'cover' : 'gallery');
  } else if (a.pathname.endsWith('/store.html')) {
    track('store_click', a.closest('article')?.id || 'store', a.closest('nav') ? 'nav' : 'link');
  }
}

function init() {
  let choice: Choice | null = null;
  try {
    const saved = localStorage.getItem(preference);
    if (saved === 'yes' || saved === 'no') choice = saved;
  } catch { /* If storage is blocked, consent lasts only on this page. */ }
  const host = document.createElement('div');
  const shadow = host.attachShadow({mode:'open'});
  shadow.innerHTML = `
    <style>
      :host{display:block;font:14px/1.4 Figtree,Arial,sans-serif;color:var(--fg,#eee);letter-spacing:normal}
      aside{box-sizing:border-box;position:fixed;bottom:16px;right:16px;z-index:2147483646;
        max-width:min(405px,calc(100vw - 32px));background:var(--bg,#141414);color:inherit;
        border:1px solid var(--rule,#555);box-shadow:0 8px 36px #0003;padding:16px;border-radius:8px}
      p{margin:0 0 12px}button{cursor:pointer;font:inherit;color:inherit;background:none;border:0;padding:8px}
      aside button{font-weight:650;border:1px solid var(--muted,#999);border-radius:24px;width:47%;min-height:40px}
      aside button+button{margin-left:5%}button:hover,button:focus-visible{color:var(--accent,#ff6935)}
      #settings{display:block;margin:auto;text-decoration:underline;text-underline-offset:3px;font-size:13px}
      #settings.float{position:fixed;bottom:6px;left:8px;z-index:1000;background:#151515;color:white;border-radius:20px}
      [hidden],#settings[hidden]{display:none}
    </style>
    <button id="settings">Cookie settings</button>
    <aside aria-label="Analytics preferences" hidden>
      <p>Allow Google Analytics cookies to measure visits, project views and clicks? Your choice won’t affect the site. You can change it in Cookie settings.</p>
      <button id="no">Decline</button><button id="yes">Allow</button>
    </aside>`;
  document.body.append(host);
  const panel = shadow.querySelector('aside')!;
  const settings = shadow.querySelector<HTMLButtonElement>('#settings')!;
  if (!document.querySelector('body > footer')) settings.className = 'float';
  const show = (open:boolean) => {
    panel.hidden = !open;
    settings.hidden = open;
  };
  settings.onclick = () => { show(true); shadow.querySelector<HTMLButtonElement>('#no')!.focus(); };
  function choose(next:Choice) {
    try { localStorage.setItem(preference, next); } catch { /* Page only */ }
    show(false);
    if (next === 'yes') enable();
    else if (active) {
      active = false;
      ga[`ga-disable-${id}`] = true;
      const keys = document.cookie.split(';').map(pair => pair.trim().split('=')[0]);
      const stream = '_ga_' + id.slice(2);
      try {
        ownsGa ||= localStorage.getItem(preference + ':own-ga') === 'yes';
        localStorage.removeItem(preference + ':own-ga');
      } catch { /* Session only */ }
      const shared = keys.some(key => key.startsWith('_ga_') && key !== stream);
      for (const key of keys) {
        if (key !== stream && !key.startsWith('zaky_ga') && !(key === '_ga' && ownsGa && !shared)) continue;
        for (const path of [base, '/']) {
          const remove = key + '=;Max-Age=0;Path=' + path;
          document.cookie = remove;
          document.cookie = remove + ';Domain=' + location.hostname;
        }
      }
      ownsGa = false;
    }
  }
  shadow.querySelector<HTMLButtonElement>('#yes')!.onclick = () => choose('yes');
  shadow.querySelector<HTMLButtonElement>('#no')!.onclick = () => choose('no');
  window.addEventListener('storage', e => {
    if (e.key === preference && e.newValue === 'no' && active) choose('no');
  });
  show(!choice);
  document.addEventListener('click', onLink);
  document.addEventListener('auxclick', onLink);
  document.querySelector('#contact form')?.addEventListener('submit', () => track('email_draft_open','contact','form'));
  const played = new WeakSet<HTMLVideoElement>();
  document.addEventListener('playing', e => {
    const v = e.target;
    if (!active || !(v instanceof HTMLVideoElement) || played.has(v)) return;
    played.add(v);
    track('portfolio_video_play', v.getAttribute('aria-label') || 'reel', 'play');
  }, true);
  if (choice === 'yes') enable();
}
if (location.hostname === 'zakyjundana.github.io' && location.pathname.startsWith(base) && window.top === window) init();
