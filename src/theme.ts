const root = document.documentElement;
const toggle = document.querySelector<HTMLButtonElement>('.theme')!;
function apply(light: boolean) {
  root.classList.toggle('light', light);
  toggle.setAttribute('aria-label', light ? 'Use dark theme' : 'Use light theme');
}
try {
  apply(localStorage.getItem('theme') === 'light');
} catch {
  apply(false);
}
toggle.onclick = () => {
  const light = !root.classList.contains('light');
  apply(light);
  try {
    localStorage.setItem('theme', light ? 'light' : 'dark');
  } catch {
    /* Storage is optional. */
  }
};
