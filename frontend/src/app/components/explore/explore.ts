import { Component, signal, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AuthService } from '../../auth/auth.service';
import { RouterLink } from '@angular/router';
import { forkJoin, Observable } from 'rxjs';

@Component({
  selector: 'app-explore',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './explore.html',
  styleUrl: './explore.css'
})
export class Explore implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly platformId = inject(PLATFORM_ID);

  noticias = signal<any[]>([]);
  loading = signal(true);

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.cargarExplorar();
    }
  }

  private cargarExplorar(): void {
    this.loading.set(true);
    this.authService.getRss().subscribe({
      next: (res: any) => {
        const fuentes = res.rss || res;
        this.obtenerNoticiasDeFuentes(fuentes);
      },
      error: () => this.loading.set(false)
    });
  }

  private obtenerNoticiasDeFuentes(fuentes: any[]): void {
    const seleccionFuentes = [...fuentes].sort(() => 0.5 - Math.random()).slice(0, 8);
    const peticiones: Observable<string>[] = seleccionFuentes.map(f => this.authService.getFeedContent(f.link));

    forkJoin<string[]>(peticiones).subscribe({
      next: (xmls) => {
        if (typeof DOMParser !== 'undefined') {
          this.noticias.set(this.procesarXmls(xmls, seleccionFuentes));
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  private procesarXmls(xmls: string[], fuentes: any[]): any[] {
    const parser = new DOMParser();
    let todas: any[] = [];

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
        fecha: item.querySelector("pubDate")?.textContent || '', // Extraemos la fecha
        medio: fuentes[i].medio,
        logo: fuentes[i].imagen
      }));
      todas = [...todas, ...mapeadas];
    });

    return [...todas].sort(() => 0.5 - Math.random()).slice(0, 20);
  }

  verNoticia(url: string) {
    window.open(url, '_blank');
  }
}