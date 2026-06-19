import { Component, OnInit, OnDestroy, inject, PLATFORM_ID, HostListener, signal, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin, Subscription } from 'rxjs';
import { UserService } from '../../utils/services/user.service';
import { parsearFeed } from '../../utils/utils/rss-parser.util';

interface FuenteRSS {
  id: number;
  medio: string;
  link: string;
  imagen: string;
}

interface NoticiaAzar {
  titular: string;
  link: string;
  medio: string;
}

interface FuenteSugerida extends FuenteRSS {
  visible: boolean;
}

@Component({
  selector: 'app-sidebar-right',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './sidebar-right.html',
  styleUrl: './sidebar-right.css',
  changeDetection: ChangeDetectionStrategy.Default
})
export class SidebarRight implements OnInit, OnDestroy {
  private readonly userService = inject(UserService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly subscripciones = new Subscription();

  todosRss: FuenteRSS[] = [];
  usuarioRssIds = new Set<number>();
  
  sugeridos = signal<FuenteSugerida[]>([]);
  noticiasAzar = signal<NoticiaAzar[]>([]);
  totalmenteSuscrito = signal<boolean>(false);
  
  mostrarBoton = false;
  userId: number | null = null;

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const idStr = localStorage.getItem('usuario_id');
      this.userId = idStr ? Number(idStr) : null;
      
      if (this.userId) {
        this.cargarDatos();
      }
    }
  }

  ngOnDestroy(): void {
    this.subscripciones.unsubscribe();
  }

  @HostListener('window:scroll', [])
  onWindowScroll(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.mostrarBoton = window.scrollY > 300;
    }
  }

  scrollToTop(): void {
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  suscribir(rss: FuenteSugerida, indice: number): void {
    if (!this.userId) return;

    this.usuarioRssIds.add(rss.id);
    const ids = Array.from(this.usuarioRssIds);

    const sub = this.userService.setUserRss(this.userId, ids).subscribe({
      next: () => {
        const siguiente = this.getSiguienteSugerido();
        
        if (siguiente) {
          this.sugeridos.update(list => {
            const newList = [...list];
            newList[indice] = { ...siguiente, visible: false };
            return newList;
          });

          this.totalmenteSuscrito.set(false);
          
          setTimeout(() => {
            this.sugeridos.update(list => {
              if (list[indice] && list[indice].id === siguiente.id) {
                const newList = [...list];
                newList[indice] = { ...newList[indice], visible: true };
                return newList;
              }
              return list;
            });
          }, 50);
        } else {
          this.sugeridos.update(list => {
            const newList = [...list];
            newList.splice(indice, 1);
            return newList;
          });
          
          this.totalmenteSuscrito.set(this.sugeridos().length === 0);
        }
      },
      error: () => {
        this.usuarioRssIds.delete(rss.id);
      }
    });

    this.subscripciones.add(sub);
  }

  private cargarDatos(): void {
    this.sugeridos.set([]);
    this.noticiasAzar.set([]);
    this.totalmenteSuscrito.set(false);

    const sub = forkJoin({
      todos: this.userService.getRss(),
      usuario: this.userService.getUserRss(this.userId!)
    }).subscribe({
      next: (data) => {
        const todosRaw = data.todos?.rss || data.todos;
        this.todosRss = Array.isArray(todosRaw) ? todosRaw : [];
        
        const usuarioRaw = data.usuario?.rss || data.usuario;
        const usuarioRss = Array.isArray(usuarioRaw) ? usuarioRaw : [];
        
        this.usuarioRssIds = new Set(usuarioRss.map(r => r.id));
        this.calcularSugeridos();
        
        if (usuarioRss.length > 0) {
          this.cargarNoticiasAzar(usuarioRss);
        } else if (this.todosRss.length > 0) {
          this.cargarNoticiasAzar(this.todosRss);
        }
      },
      error: () => {
        this.todosRss = [];
        this.calcularSugeridos();
      }
    });

    this.subscripciones.add(sub);
  }

  private calcularSugeridos(): void {
    const noSuscritos = this.todosRss.filter(r => !this.usuarioRssIds.has(r.id));
    
    if (noSuscritos.length === 0) {
      this.totalmenteSuscrito.set(true);
      this.sugeridos.set([]);
      return;
    }

    this.totalmenteSuscrito.set(false);
    const mezclados = [...noSuscritos].sort(() => 0.5 - Math.random()).slice(0, 3);
    this.sugeridos.set(mezclados.map(r => ({ ...r, visible: true })));
  }

  private getSiguienteSugerido(): FuenteRSS | null {
    const idsActuales = new Set(this.sugeridos().map(s => s.id));
    const candidatos = this.todosRss.filter(
      r => !this.usuarioRssIds.has(r.id) && !idsActuales.has(r.id)
    );
    
    if (candidatos.length === 0) return null;
    return candidatos[Math.floor(Math.random() * candidatos.length)];
  }

  private cargarNoticiasAzar(fuentes: FuenteRSS[]): void {
    if (!fuentes || fuentes.length === 0) {
      this.noticiasAzar.set([]);
      return;
    }
    const fuentesMezcladas = [...fuentes].sort(() => 0.5 - Math.random());
    this.intentarCargarFeedAlternativo(fuentesMezcladas, 0, false);
  }

  private intentarCargarFeedAlternativo(fuentes: FuenteRSS[], indice: number, usandoTodos: boolean): void {
    if (indice >= fuentes.length) {
      if (!usandoTodos && this.todosRss.length > 0) {
        const todosMezclados = [...this.todosRss].sort(() => 0.5 - Math.random());
        this.intentarCargarFeedAlternativo(todosMezclados, 0, true);
      } else {
        this.noticiasAzar.set([]);
      }
      return;
    }

    const fuente = fuentes[indice];
    
    const sub = this.userService.getFeedContent(fuente.link).subscribe({
      next: (xml: string) => {
        if (!xml) {
          this.intentarCargarFeedAlternativo(fuentes, indice + 1, usandoTodos);
          return;
        }
        
        const noticias = parsearFeed(xml, { 
          medio: fuente.medio, 
          imagen: fuente.imagen 
        });
        
        const noticiasArray = Array.isArray(noticias) ? noticias : [];
        
        if (noticiasArray.length === 0) {
          this.intentarCargarFeedAlternativo(fuentes, indice + 1, usandoTodos);
          return;
        }
        
        const azar = [...noticiasArray]
          .sort(() => 0.5 - Math.random())
          .slice(0, 3)
          .map(n => ({ titular: n.titular, link: n.link, medio: n.medio }));
          
        this.noticiasAzar.set(azar);
      },
      error: () => {
        this.intentarCargarFeedAlternativo(fuentes, indice + 1, usandoTodos);
      }
    });

    this.subscripciones.add(sub);
  }
}