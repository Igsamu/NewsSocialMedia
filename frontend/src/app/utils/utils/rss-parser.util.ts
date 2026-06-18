function extraerTexto(item: Element, tag: string): string {
  return (item.querySelector(tag)?.textContent || '').trim();
}

function extraerLink(item: Element): string {
  const linkEl = item.querySelector("link");
  if (linkEl?.textContent?.trim()) return linkEl.textContent.trim();
  return item.querySelector("link[rel='alternate']")?.getAttribute("href") || '#';
}

export function parsearFeed(xml: string, fuente: { medio: string, imagen: string }): any[] {
  if (typeof DOMParser === 'undefined') return [];
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xml, "text/xml");
  const items = Array.from(xmlDoc.querySelectorAll("item"));
  return items.map(item => ({
    titular: extraerTexto(item, "title")
      .replaceAll('&#039;', "'").replaceAll('&quot;', '"')
      .replaceAll('&amp;', '&').replaceAll('&nbsp;', ' '),
    link: extraerLink(item),
    fecha: extraerTexto(item, "pubDate"),
    medio: fuente.medio,
    logo: fuente.imagen
  }));
}

export function ordenarPorFecha(noticias: any[]): any[] {
  return [...noticias].sort((a, b) =>
    new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
  );
}