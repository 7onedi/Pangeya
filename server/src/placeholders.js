// Заглушки з початкового контенту: відео «рікрол» у галереї та PDF на /downloads/,
// яких немає на сервері. Чисті функції (без БД), їх використовує scripts/clean-placeholders.js.

export const PLACEHOLDER_VIDEO_ID = 'dQw4w9WgXcQ';

const isPlaceholderVideo = (item) =>
  item?.type === 'video' && typeof item.videoUrl === 'string' && item.videoUrl.includes(PLACEHOLDER_VIDEO_ID);

// Відео-заглушка стає звичайним фото в тому самому слоті (розкладка не ламається)
export const cleanGallery = (pages) => {
  let changed = 0;
  const data = pages.map((page) =>
    page.map((item) => {
      if (!isPlaceholderVideo(item)) return item;
      changed += 1;
      const { videoUrl, ...rest } = item;
      const alt = typeof rest.alt === 'string' ? rest.alt.replace(/ video$/i, '') : rest.alt;
      return { ...rest, alt, type: 'image' };
    })
  );
  return { data, changed };
};

// /downloads/*.pdf ніколи не існували на сервері: очищаємо, щоб на сайті не було кнопки в нікуди
export const cleanProjects = (list) => {
  let changed = 0;
  const data = list.map((project) => {
    if (!project.downloadUrl?.startsWith('/downloads/')) return project;
    changed += 1;
    return { ...project, downloadUrl: '' };
  });
  return { data, changed };
};
