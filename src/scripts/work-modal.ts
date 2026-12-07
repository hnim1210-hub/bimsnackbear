// Popup xem tác phẩm kiểu Behance trên trang chủ.
// Bấm vào một tác phẩm trên con đường → tải khối <article class="project"> của trang tác phẩm
// (cùng nội dung với /tac-pham/<slug>/) vào lớp phủ, đổi đường dẫn để gửi link vẫn mở đúng tác phẩm.
// Đóng: nút ✕, phím Esc, bấm ra nền tối, hoặc nút Quay lại của trình duyệt.
// Lỗi mạng hay trình duyệt cũ → mở trang tác phẩm như bình thường.
import { initLightbox } from './lightbox';
import { initRail } from './rail';

export function initWorkModal() {
  const modal = document.getElementById('work-modal');
  const body = modal?.querySelector<HTMLElement>('.wm-body');
  const closeBtn = modal?.querySelector<HTMLButtonElement>('.wm-close');
  if (!modal || !body || !closeBtn || !('fetch' in window) || !('DOMParser' in window)) return;

  const homeUrl = location.pathname + location.search;
  const homeTitle = document.title;
  const cache = new Map<string, Promise<Document>>();
  let pushed = false; // đã thêm một mục vào lịch sử trình duyệt khi mở popup
  let lastTrigger: HTMLElement | null = null;
  let session: AbortController | null = null;

  const fetchDoc = (url: string) => {
    if (!cache.has(url)) {
      cache.set(url, fetch(url).then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.text();
      }).then((html) => new DOMParser().parseFromString(html, 'text/html')));
      cache.get(url)!.catch(() => cache.delete(url));
    }
    return cache.get(url)!;
  };

  async function load(url: string) {
    const doc = await fetchDoc(url);
    const project = doc.querySelector<HTMLElement>('.project');
    if (!project) throw new Error('no project');
    session?.abort();
    session = new AbortController();
    body!.replaceChildren(document.importNode(project, true));
    modal!.scrollTop = 0;
    document.title = doc.title;
    const article = body!.querySelector<HTMLElement>('.project')!;
    initLightbox(article, session.signal);
    initRail(article, session.signal);
    // Trong popup: nút "Tất cả tác phẩm" = đóng; bấm tác phẩm trong dải "Tác phẩm khác" = mở ngay trong popup
    article.querySelector('[data-close-project]')?.addEventListener('click', (e) => { e.preventDefault(); close(); }, { signal: session.signal });
    article.querySelectorAll<HTMLAnchorElement>('[data-other-project]').forEach((a) => a.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const next = a.href;
      load(next).then(() => history.replaceState({ workModal: true }, '', next)).catch(() => (location.href = next));
    }, { signal: session!.signal }));
  }

  async function open(url: string, trigger: HTMLElement) {
    lastTrigger = trigger;
    modal!.hidden = false;
    modal!.classList.add('loading');
    document.body.classList.add('modal-open');
    closeBtn!.focus({ preventScroll: true });
    try {
      await load(url);
      if (location.href === url) pushed = true; // mở lại bằng nút Tiến
      else if (!pushed) { history.pushState({ workModal: true }, '', url); pushed = true; }
      else history.replaceState({ workModal: true }, '', url);
    } catch {
      location.href = url; // không tải được → mở trang tác phẩm
      return;
    } finally {
      modal!.classList.remove('loading');
    }
  }

  function hide() {
    session?.abort();
    session = null;
    modal!.hidden = true;
    body!.replaceChildren();
    document.body.classList.remove('modal-open');
    document.title = homeTitle;
    lastTrigger?.focus({ preventScroll: true });
  }

  // Đóng bằng nút/Esc/nền: lùi lịch sử nếu popup đã thêm mục, để nút Quay lại không mở lại popup
  function close() {
    if (pushed) { pushed = false; history.back(); }
    else { history.replaceState(null, '', homeUrl); }
    hide();
  }

  // Bấm vào ảnh, tên hay "Xem n ảnh →" của một tác phẩm trên con đường
  document.getElementById('rows')?.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href*="/tac-pham/"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    open(a.href, a);
  });
  // Rê chuột vào tác phẩm thì tải sẵn để popup mở nhanh
  document.getElementById('rows')?.addEventListener('pointerover', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href*="/tac-pham/"]');
    if (a) fetchDoc(a.href).catch(() => {});
  });

  closeBtn.addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); }); // bấm ra nền tối
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) close(); });
  // Nút Quay lại / Tiến của trình duyệt
  addEventListener('popstate', (e) => {
    if (!modal.hidden && !(e.state && e.state.workModal)) { pushed = false; hide(); }
    // Bấm Tiến lại vào tác phẩm vừa đóng → mở lại popup
    else if (modal.hidden && e.state && e.state.workModal) { pushed = true; open(location.href, lastTrigger ?? document.body); }
  });
}
