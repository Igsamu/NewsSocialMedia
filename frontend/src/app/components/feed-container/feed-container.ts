import { Component, OnInit, OnDestroy, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { forkJoin, Observable, interval, Subscription } from 'rxjs';

@Component({
  selector: 'app-feed-container',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './feed-container.html',
  styleUrl: './feed-container.css'
})
export class FeedContainerComponent implements OnInit, OnDestroy {
  private readonly authService = inject(AuthService);
  private readonly platformId = inject(PLATFORM_ID);
  
  private feedSubscription?: Subscription;

  noticias = signal<any[]>([]);
  cargando = signal(true);

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.cargarFeedPersonalizado();

      this.feedSubscription = interval(180000).subscribe(() => {
        this.cargarFeedPersonalizado(false); // Pasamos false para no mostrar el spinner cada vez
      });
    }
  }

  ngOnDestroy() {
    if (this.feedSubscription) {
      this.feedSubscription.unsubscribe();
    }
  }

  cargarFeedPersonalizado(mostrarSpinner: boolean = true) {
    if (mostrarSpinner) this.cargando.set(true);

    const idGuardado = localStorage.getItem('usuario_id');
    const userId = idGuardado ? Number(idGuardado) : 0;

    if (userId === 0) {
      this.cargando.set(false);
      return;
    }

    this.authService.getUserRss(userId).subscribe({
      next: (res: any) => this.procesarFuentes(res.rss || []),
      error: () => this.cargando.set(false)
    });
  }

  private procesarFuentes(fuentes: any[]) {
    if (fuentes.length === 0) {
      this.cargando.set(false);
      return;
    }

    const peticiones: Observable<string>[] = fuentes.map(f => this.authService.getFeedContent(f.link));

    forkJoin<string[]>(peticiones).subscribe({
      next: (xmls) => {
        this.noticias.set(this.extraerNoticias(xmls, fuentes));
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false)
    });
  }

  private extraerNoticias(xmls: string[], fuentes: any[]): any[] {
    let todas: any[] = [];
    if (typeof DOMParser === 'undefined') return [];

    const parser = new DOMParser();

    xmls.forEach((xml, i) => {
      const xmlDoc = parser.parseFromString(xml, "text/xml");
      const items = Array.from(xmlDoc.querySelectorAll("item"));

      const mapeadas = items.map(item => ({
        titular: (item.querySelector("title")?.textContent || '')
           .replaceAll('&#039;', "'")
           .replaceAll('&quot;', '"')
           .replaceAll('&amp;', '&')
           .replaceAll('&nbsp;', ' '),
        link: item.querySelector("link")?.textContent || '#',
        fecha: item.querySelector("pubDate")?.textContent || '',
        medio: fuentes[i].medio,
        logo: fuentes[i].imagen
      }));

      todas = [...todas, ...mapeadas];
    });

    return [...todas].sort((a, b) =>
      new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
    );
  }

  verNoticia(url: string) {
    window.open(url, '_blank');
  }
}