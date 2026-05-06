import { Component, OnInit, Inject, PLATFORM_ID, HostListener, ChangeDetectorRef } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../auth/auth.service';

interface FuenteRSS {
  id: number;
  medio: string;
  link: string;
  imagen: string;
}

interface NoticiaAzar {
  titular: string;
  link: string;
}

interface RssResponse {
  rss: FuenteRSS[];
}

@Component({
  selector: 'app-sidebar-right',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './sidebar-right.html',
  styleUrl: './sidebar-right.css',
})
export class SidebarRight implements OnInit {
  sugeridos: FuenteRSS[] = [];
  noticiasAzar: NoticiaAzar[] = [];
  mostrarBoton: boolean = false;
  userId: number | null = null;

  constructor(
    private readonly authService: AuthService,
    private readonly cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private readonly platformId: Object
  ) { }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const idStr = localStorage.getItem('usuario_id');
      this.userId = idStr ? Number(idStr) : null;
      this.cargarDatos();
    }
  }

  @HostListener('window:scroll', [])
  onWindowScroll(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.mostrarBoton = window.scrollY > 300;
      this.cdr.detectChanges();
    }
  }

  scrollToTop(): void {
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  private cargarDatos(): void {
    if (!this.userId) return;

    forkJoin({
      todos: this.authService.getRss(),
      usuario: this.authService.getUserRss(this.userId)
    }).subscribe({
      next: (data: { todos: any, usuario: any }) => {
        const todosRss = data.todos.rss || data.todos || [];
        const usuarioRss = data.usuario.rss || data.usuario || [];

        this.sugeridos = [...todosRss]
          .filter(rss => !usuarioRss.some((u: any) => u.id === rss.id))
          .sort(() => 0.5 - Math.random())
          .slice(0, 3);

        if (usuarioRss.length > 0) {
          this.cargarNoticiasAzar(usuarioRss);
        }
        this.cdr.detectChanges();
      }
    });
  }

  private cargarNoticiasAzar(fuentes: FuenteRSS[]): void {
    const fuenteAleatoria = fuentes[Math.floor(Math.random() * fuentes.length)];

    this.authService.getFeedContent(fuenteAleatoria.link).subscribe({
      next: (xml: string) => {
        if (typeof DOMParser !== 'undefined') {
          const parser = new DOMParser();
          const xmlDoc = parser.parseFromString(xml, "text/xml");
          const items = Array.from(xmlDoc.querySelectorAll("item"));

          this.noticiasAzar = [...items]
            .sort(() => 0.5 - Math.random())
            .slice(0, 3)
            .map(item => ({
              titular: (item.querySelector("title")?.textContent || '')
                .replaceAll('&#039;', "'")
                .replaceAll('&quot;', '"')
                .replaceAll('&amp;', '&')
                .replaceAll('&nbsp;', ' '),
              link: item.querySelector("link")?.textContent || '#'
            }));
          this.cdr.detectChanges();
        }
      }
    });
  }
}