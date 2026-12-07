// Xem ảnh lớn (kích thước gốc) trong một tác phẩm: bấm ảnh để mở, ←/→ hoặc vuốt để chuyển, Esc để đóng.
// Dùng được cả trên trang tác phẩm lẫn trong popup (truyền khối .project và signal để gỡ sự kiện khi đóng popup).
export function initLightbox(root: ParentNode, signal?: AbortSignal) {
  const lb = root.querySelector<HTMLElement>('.lightbox');
  const triggers = [...root.querySelectorAll<HTMLElement>('[data-full]')];
  if (!lb || !triggers.length) return;
  const img = lb.querySelector('img')!;
  const counter = lb.querySelector('[data-counter]')!;
  const opts = signal ? { signal } : undefined;
  let index = 0;
  // Trong popup, trang đã bị khoá cuộn sẵn: không mở khoá khi đóng ảnh lớn
  const inModal = () => document.body.classList.contains('modal-open');

  const show = (i: number) => {
    index = (i + triggers.length) % triggers.length;
    const t = triggers[index];
    img.src = t.dataset.full!;
    img.alt = t.dataset.alt ?? '';
    counter.textContent = `${index + 1} / ${triggers.length}`;
  };
  const open = (i: number) => {
    show(i);
    lb.hidden = false;
    if (!inModal()) document.body.style.overflow = 'hidden';
    lb.querySelector<HTMLButtonElement>('[data-close]')!.focus();
  };
  const close = () => {
    lb.hidden = true;
    if (!inModal()) document.body.style.overflow = '';
    triggers[index]?.focus();
  };

  triggers.forEach((t, i) => t.addEventListener('click', () => open(i), opts));
  lb.querySelector('[data-close]')!.addEventListener('click', close, opts);
  lb.querySelector('[data-prev]')!.addEventListener('click', () => show(index - 1), opts);
  lb.querySelector('[data-next]')!.addEventListener('click', () => show(index + 1), opts);
  document.addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') { e.stopImmediatePropagation(); close(); }
    if (e.key === 'ArrowRight') show(index + 1);
    if (e.key === 'ArrowLeft') show(index - 1);
  }, { capture: true, ...(opts ?? {}) });
  // Vuốt trái/phải trên điện thoại
  let x0: number | null = null;
  lb.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true, ...(opts ?? {}) });
  lb.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
    x0 = null;
  }, opts);
}
