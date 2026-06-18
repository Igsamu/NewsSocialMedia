import { Component, OnInit, OnDestroy, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { UserService } from '../../utils/services/user.service';
import { parsearFeed, ordenarPorFecha } from '../../utils/utils/rss-parser.util';

@Component({
  selector: 'app-rss-main-view',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './rss-main-view.html',
  styleUrl: './rss-main-view.css'
})
export class RssMainView implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly userService = inject(UserService);
  private readonly platformId = inject(PLATFORM_ID);

  medioNombre = signal('');
  medioLogo = signal('');
  noticias = signal<any[]>([]);
  loading = signal(true);
  nuevasNoticias = signal<any[]>([]);
  private intervalId: any;

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.route.params.subscribe(params => {
        this.medioNombre.set(params['medio']);
        this.nuevasNoticias.set([]);
        this.cargarNoticiasDelMedio(true);
        this.iniciarTemporizador();
      });
    }
  }

  iniciarTemporizador() {
    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = setInterval(() => {
      this.cargarNoticiasDelMedio(false);
    }, 80000);
  }

  cargarNoticiasDelMedio(esCargaInicial: boolean) {
    if (esCargaInicial) this.loading.set(true);
    this.userService.getRss().subscribe({
      next: (fuentes: any) => {
        const lista = fuentes.rss || fuentes;
        const fuente = lista.find((f: any) => f.medio === this.medioNombre());
        if (fuente) {
          this.medioLogo.set(fuente.imagen);
          this.userService.getFeedContent(fuente.link).subscribe({
            next: (xml: string) => {
              const noticias = ordenarPorFecha(
                parsearFeed(xml, { medio: fuente.medio, imagen: fuente.imagen })
              );
              if (esCargaInicial) {
                this.noticias.set(noticias);
                this.nuevasNoticias.set([]);
              } else {
                const linksActuales = new Set(this.noticias().map(n => n.link));
                const filtradas = noticias.filter(n => !linksActuales.has(n.link));
                this.nuevasNoticias.set(filtradas);
              }
              if (esCargaInicial) this.loading.set(false);
            },
            error: () => { if (esCargaInicial) this.loading.set(false); }
          });
        } else {
          if (esCargaInicial) this.loading.set(false);
        }
      },
      error: () => { if (esCargaInicial) this.loading.set(false); }
    });
  }

  inyectarNuevosPosts() {
    this.noticias.set([...this.nuevasNoticias(), ...this.noticias()]);
    this.nuevasNoticias.set([]);
  }

  verNoticia(url: string) {
    window.open(url, '_blank');
  }

  ngOnDestroy() {
    if (this.intervalId) clearInterval(this.intervalId);
  }
}