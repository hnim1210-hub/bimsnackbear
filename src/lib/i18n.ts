// Chữ của giao diện. Mặc định ở đây; các chữ trong UI_FIELDS người dùng sửa được trong trang quản trị
// (Giới thiệu & Liên hệ → Chữ trên giao diện, file src/data/giao-dien.yml). Ô trống thì dùng mặc định.
import { getUiText, type Lang } from './content';
import { UI_FIELDS } from './ui-fields';

export const UI = {
  vi: {
    navAbout: 'Giới thiệu', navWorks: 'Tác phẩm', navContact: 'Liên hệ', navLabel: 'Mục chính', toTop: 'Về đầu trang',
    works: 'Tác phẩm', filterLabel: 'Lọc theo loại tranh', all: 'Tất cả', trailEnd: 'Con đường còn tiếp…',
    kind: { 'sang-tac': 'Tranh sáng tác', 'tranh-dat': 'Tranh đặt' },
    images: (n: number) => `${n} ảnh`, viewN: (n: number) => `Xem ${n} ảnh →`, viewWork: (t: string) => `Xem tác phẩm ${t}`,
    contact: 'Liên hệ', collab: 'Hợp tác', copy: 'Chép email', copied: 'Đã chép', selected: 'Đã chọn, nhấn Ctrl+C', open: 'Mở', phone: 'Điện thoại',
    rights: 'Mọi hình ảnh thuộc bản quyền tác giả.', madeBy: 'Làm bằng tay, có chút mực son.',
    back: '← Tất cả tác phẩm', fKind: 'Loại tranh', fClient: 'Khách đặt', fYear: 'Năm', fMedium: 'Chất liệu', fImages: 'Số ảnh', closeProject: 'Đóng', moreWorks: 'Tác phẩm khác',
    next: 'Tác phẩm tiếp theo', enlarge: (k: number) => `Xem lớn ảnh ${k}`, viewer: 'Xem ảnh lớn',
    close: 'Đóng ✕', prev: '← Trước', nextImg: 'Sau →', switchTo: 'English', langName: 'Tiếng Việt', empty: 'Chưa có tác phẩm nào.',
  },
  en: {
    navAbout: 'About', navWorks: 'Works', navContact: 'Contact', navLabel: 'Main', toTop: 'Back to top',
    works: 'Works', filterLabel: 'Filter by type', all: 'All', trailEnd: 'The road goes on…',
    kind: { 'sang-tac': 'Personal work', 'tranh-dat': 'Commissions' },
    images: (n: number) => `${n} images`, viewN: (n: number) => `View ${n} images →`, viewWork: (t: string) => `View work ${t}`,
    contact: 'Contact', collab: 'Commissions', copy: 'Copy email', copied: 'Copied', selected: 'Selected, press Ctrl+C', open: 'Open', phone: 'Phone',
    rights: 'All images © the artist.', madeBy: 'Made by hand, with a touch of cinnabar.',
    back: '← All works', fKind: 'Type', fClient: 'Commissioned by', fYear: 'Year', fMedium: 'Medium', fImages: 'Images', closeProject: 'Close', moreWorks: 'More works',
    next: 'Next work', enlarge: (k: number) => `Enlarge image ${k}`, viewer: 'Image viewer',
    close: 'Close ✕', prev: '← Previous', nextImg: 'Next →', switchTo: 'Tiếng Việt', langName: 'English', empty: 'No works yet.',
  },
} as const;

type Texts = { -readonly [K in keyof (typeof UI)['vi']]: (typeof UI)['vi'][K] extends (...a: any[]) => any ? (typeof UI)['vi'][K] : string } & {
  kind: { 'sang-tac': string; 'tranh-dat': string };
};
const cache: Partial<Record<Lang, Texts>> = {};

/** Chữ giao diện của một ngôn ngữ: mặc định + những ô người dùng đã sửa. "{n}" trong chữ được thay bằng số. */
export function t(lang: Lang): Texts {
  if (cache[lang]) return cache[lang]!;
  const out = { ...UI[lang], kind: { ...UI[lang].kind } } as unknown as Record<string, any>;
  const custom = getUiText();
  for (const [group, key, uiKey] of UI_FIELDS) {
    const v = custom[group]?.[`${key}_${lang}`];
    if (typeof v !== 'string' || !v.trim()) continue;
    const text = v.trim();
    if (uiKey.startsWith('kind.')) out.kind[uiKey.slice(5)] = text;
    else if (typeof out[uiKey] === 'function') out[uiKey] = (n: number) => text.replace(/\{n\}/g, String(n));
    else out[uiKey] = text;
  }
  return (cache[lang] = out as Texts);
}

/** Đường dẫn theo ngôn ngữ: tiếng Việt ở gốc, tiếng Anh dưới /en. */
export const home = (lang: Lang) => (lang === 'vi' ? '/' : '/en/');
export const workUrl = (lang: Lang, slug: string) => `${lang === 'vi' ? '' : '/en'}/tac-pham/${slug}/`;
