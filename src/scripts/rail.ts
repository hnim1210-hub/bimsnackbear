// Dải "Tác phẩm khác" cuối trang tác phẩm / popup: trượt ngang.
// Điện thoại: vuốt (cuộn ngang sẵn có). Máy tính: nút ‹ ›, cuộn ngang bằng bàn di chuột, hoặc kéo bằng chuột.
export function initRail(root: ParentNode, signal?: AbortSignal) {
  const rail = root.querySelector<HTMLElement>('.pj-rail');
  if (!rail) return;
  const prev = root.querySelector<HTMLButtonElement>('[data-rail-prev]');
  const next = root.querySelector<HTMLButtonElement>('[data-rail-next]');
  const opts = signal ? { signal } : undefined;
  const smooth = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

  // Nút ‹ › trượt gần một khung nhìn; tự mờ đi khi đã tới đầu/cuối dải
  const update = () => {
    const max = rail.scrollWidth - rail.clientWidth - 2;
    if (prev) prev.disabled = rail.scrollLeft <= 2;
    if (next) next.disabled = rail.scrollLeft >= max;
    root.querySelector('.pj-arrows')?.toggleAttribute('hidden', max <= 0);
  };
  const by = (dir: number) => rail.scrollBy({ left: dir * rail.clientWidth * 0.8, behavior: smooth as ScrollBehavior });
  prev?.addEventListener('click', () => by(-1), opts);
  next?.addEventListener('click', () => by(1), opts);
  rail.addEventListener('scroll', update, { passive: true, ...(opts ?? {}) });
  addEventListener('resize', update, opts);
  rail.querySelectorAll('img').forEach((img) => img.addEventListener('load', update, { once: true }));
  update();

  // Kéo bằng chuột (chỉ chuột; cảm ứng đã có vuốt sẵn). Kéo xa > 6px thì không tính là bấm.
  let startX = 0, startLeft = 0, dragging = false, moved = false;
  rail.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    dragging = true; moved = false; startX = e.clientX; startLeft = rail.scrollLeft;
  }, opts);
  addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 6) { moved = true; rail.classList.add('dragging'); }
    if (moved) rail.scrollLeft = startLeft - dx;
  }, opts);
  addEventListener('pointerup', () => {
    dragging = false;
    rail.classList.remove('dragging');
  }, opts);
  rail.addEventListener('click', (e) => {
    if (moved) { e.preventDefault(); e.stopImmediatePropagation(); moved = false; }
  }, { capture: true, ...(opts ?? {}) });
  rail.addEventListener('dragstart', (e) => e.preventDefault(), opts); // không kéo ảnh/link ra ngoài
}
