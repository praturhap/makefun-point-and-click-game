// Browser events to game verbs: maps the CSS-scaled canvas back to 1280x720 and forwards pointer and keys.

export function bindInput(canvas, handlers) {
  const toGame = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * canvas.width) / r.width, y: ((e.clientY - r.top) * canvas.height) / r.height };
  };
  canvas.addEventListener('pointermove', (e) => {
    const p = toGame(e);
    handlers.move(p.x, p.y);
  });
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const p = toGame(e);
    handlers.down(p.x, p.y, e.button);
  });
  canvas.addEventListener('pointerleave', () => handlers.leave());
  window.addEventListener('blur', () => handlers.leave());
  // Touch has no hover: the finger's position is moved first so the tap lands on the right hotspot.
  canvas.addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'touch') return;
    handlers.leave();
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    handlers.key(e);
  });
}
