import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'main/rss-view/:medio',
    renderMode: RenderMode.Server 
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];