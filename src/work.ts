import './theme';
const preview = document.querySelector('dialog')!;
const enlarged = new Image();
const player = document.createElement('video');
player.controls = player.muted = player.loop = player.playsInline = true;
player.hidden = true;
preview.append(enlarged, player);
preview.addEventListener('close', () => player.pause());
document.querySelectorAll<HTMLAnchorElement>('.grid a').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const motion = link.pathname.endsWith('.mp4');
    player.hidden = !motion;
    enlarged.hidden = motion;
    if (motion) {
      player.poster = link.querySelector('img')!.src;
      player.src = link.href;
      preview.showModal();
      void player.play().catch(() => { /* Native controls remain available. */ });
      return;
    }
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
