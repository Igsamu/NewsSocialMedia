import { Component, OnInit, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-rss-main-view',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './rss-main-view.html',
  styleUrl: './rss-main-view.css'
})
export class RssMainView implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);
  private readonly platformId = inject(PLATFORM_ID);

  medioNombre = signal('');
  medioLogo = signal('');
  noticias = signal<any[]>([]);
  loading = signal(true);

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.route.params.subscribe(params => {
        this.medioNombre.set(params['medio']);
        this.cargarNoticiasDelMedio();
      });
    }
  }

  cargarNoticiasDelMedio() {
    this.loading.set(true);
    this.authService.getRss().subscribe((fuentes: any) => {
      const lista = fuentes.rss || fuentes;
      const fuente = lista.find((f: any) => f.medio === this.medioNombre());

      if (fuente) {
        this.medioLogo.set(fuente.imagen);
        this.authService.getFeedContent(fuente.link).subscribe({
          next: (xml: string) => {
            // Verificación extra de seguridad para el servidor
            if (typeof DOMParser !== 'undefined') {
              const parser = new DOMParser();
              const xmlDoc = parser.parseFromString(xml, "text/xml");
              const items = Array.from(xmlDoc.querySelectorAll("item"));

              const news = items.map(item => ({
                titular: (item.querySelector("title")?.textContent || '')
                  .replaceAll('&#039;', "'")
                  .replaceAll('&quot;', '"')
                  .replaceAll('&amp;', '&')
                  .replaceAll('&nbsp;', ' '),
                link: item.querySelector("link")?.textContent || '#',
                fecha: item.querySelector("pubDate")?.textContent || ''
              }));

              const sortedNews = [...news].sort((a, b) => {
                return new Date(b.fecha).getTime() - new Date(a.fecha).getTime();
              });

              this.noticias.set(sortedNews);
            }
            this.loading.set(false);
          },
          error: () => this.loading.set(false)
        });
      } else {
        this.loading.set(false);
      }
    });
  }

  verNoticia(url: string) {
    window.open(url, '_blank');
  }
}