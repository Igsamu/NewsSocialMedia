import { Component, OnInit, Inject, PLATFORM_ID, ChangeDetectorRef, signal, computed } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ThemeToggleComponent } from '../../../components/theme-toggle/theme-toggle';
import { UserService } from '../../../utils/services/user.service';

@Component({
  selector: 'app-rss-selection',
  standalone: true,
  imports: [CommonModule, FormsModule, ThemeToggleComponent],
  templateUrl: './rss-selection.html',
  styleUrl: './rss-selection.css',
})
export class RssSelection implements OnInit {
  rssList = signal<any[]>([]);
  busqueda = signal('');
  userId: number | null = null;

  rssFiltrados = computed(() => {
    const term = this.busqueda().toLowerCase().trim();
    const lista = !term
      ? this.rssList()
      : this.rssList().filter(rss =>
          (rss.medio || '').toLowerCase().includes(term) ||
          (rss.categorias || '').toLowerCase().includes(term)
        );
    return [...lista].sort((a, b) =>
      (a.medio || '').localeCompare(b.medio || '', 'es')
    );
  });

  constructor(
    private readonly userService: UserService,
    private readonly router: Router,
    private readonly cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private readonly platformId: Object
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const idStr = localStorage.getItem('usuario_id');
      this.userId = idStr ? Number(idStr) : null;
      this.cargarListaRss();
    }
  }

  private cargarListaRss(): void {
    this.userService.getRss().subscribe({
      next: (res: any) => {
        const listado = res.rss || res;
        if (Array.isArray(listado)) {
          this.rssList.set(listado.map((item: any) => ({ ...item, seleccionado: false })));
          this.cdr.detectChanges();
        }
      },
      error: (err) => console.error(err)
    });
  }

  toggleSeleccion(id: number): void {
    this.rssList.update(actual => actual.map(rss =>
      rss.id === id ? { ...rss, seleccionado: !rss.seleccionado } : rss
    ));
  }

  guardarSeleccion(): void {
    if (!this.userId) return;
    const idsSeleccionados = this.rssList()
      .filter(r => r.seleccionado)
      .map(r => r.id);
    this.userService.setUserRss(this.userId, idsSeleccionados).subscribe({
      next: () => this.router.navigate(['/main']),
      error: (err) => console.error(err)
    });
  }
}