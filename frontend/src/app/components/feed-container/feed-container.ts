import { Component, OnInit, OnDestroy, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { UserService } from '../../utils/services/user.service';
import { SettingsService } from '../../utils/services/settings.service';
import { parsearFeed, ordenarPorFecha } from '../../utils/utils/rss-parser.util';
import { forkJoin, Observable, interval, Subscription } from 'rxjs';

@Component({
  selector: 'app-feed-container',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './feed-container.html',
  styleUrl: './feed-container.css'
})
export class FeedContainerComponent implements OnInit, OnDestroy {
  private readonly userService = inject(UserService);
  private readonly platformId = inject(PLATFORM_ID);
  public readonly settingsService = inject(SettingsService);

  private feedSubscription?: Subscription;
  noticias = signal<any[]>([]);
  nuevasNoticias = signal<any[]>([]);
  cargando = signal(true);

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.cargarFeedPersonalizado();
      this.feedSubscription = interval(180000).subscribe(() => {
        this.cargarFeedPersonalizado(false);
      });
    }
  }

  ngOnDestroy() {
    this.feedSubscription?.unsubscribe();
  }

  cargarFeedPersonalizado(mostrarSpinner: boolean = true) {
    if (mostrarSpinner) this.cargando.set(true);
    const idGuardado = localStorage.getItem('usuario_id');
    const userId = idGuardado ? Number(idGuardado) : 0;
    if (userId === 0) {
      this.cargando.set(false);
      return;
    }
    this.userService.getUserRss(userId).subscribe({
      next: (res: any) => this.procesarFuentes(res.rss || [], mostrarSpinner),
      error: () => this.cargando.set(false)
    });
  }

  private procesarFuentes(fuentes: any[], esCargaInicial: boolean) {
    if (fuentes.length === 0) {
      this.cargando.set(false);
      return;
    }
    const peticiones: Observable<string>[] = fuentes.map(f => this.userService.getFeedContent(f.link));
    forkJoin<string[]>(peticiones).subscribe({
      next: (xmls) => {
        let todas: any[] = [];
        xmls.forEach((xml, i) => {
          todas = [...todas, ...parsearFeed(xml, fuentes[i])];
        });
        const todasNoticias = ordenarPorFecha(todas);

        if (esCargaInicial || this.settingsService.autoUpdate()) {
          this.noticias.set(todasNoticias);
          this.nuevasNoticias.set([]);
        } else {
          const linksActuales = new Set(this.noticias().map(n => n.link));
          const filtradas = todasNoticias.filter(n => !linksActuales.has(n.link));
          this.nuevasNoticias.set(filtradas);
        }
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false)
    });
  }

  inyectarNuevosPosts() {
    this.noticias.set([...this.nuevasNoticias(), ...this.noticias()]);
    this.nuevasNoticias.set([]);
  }

  verNoticia(url: string) {
    window.open(url, '_blank');
  }
}