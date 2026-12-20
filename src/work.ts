import './theme';
const preview = document.querySelector('dialog')!;
const enlarged = new Image();
preview.append(enlarged);
document.querySelectorAll<HTMLAnchorElement>('.grid a').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    enlarged.src = link.href;
    enlarged.alt = link.querySelector('img')!.alt;
    preview.showModal();
  });
});
preview.addEventListener('click', (event) => {
  if (event.target === preview) preview.close();
});
const clips = document.querySelectorAll('video');
clips.forEach((clip) =>
  clip.addEventListener('play', () => {
    clips.forEach((other) => {
      if (other !== clip) other.pause();
    });
  }),
);
