import { Component, OnInit, Inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../auth.service';
import { Router } from '@angular/router';
import { ThemeToggleComponent } from '../../components/theme-toggle/theme-toggle';

@Component({
  selector: 'app-rss-selection',
  standalone: true,
  imports: [CommonModule, FormsModule, ThemeToggleComponent],
  templateUrl: './rss-selection.html',
  styleUrl: './rss-selection.css',
})
export class RssSelection implements OnInit {
  rssList: any[] = [];
  userId: number | null = null;

  constructor(
    private readonly authService: AuthService,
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
    this.authService.getRss().subscribe({
      next: (res: any) => {
        const listadoOriginal = res.rss || res;
        this.mapearRss(listadoOriginal);
      },
      error: (err) => {
        console.error('Error al obtener lista RSS', err);
      }
    });
  }

  private mapearRss(listado: any): void {
    if (Array.isArray(listado)) {
      this.rssList = listado.map((item: any) => ({
        ...item,
        seleccionado: false
      }));
      this.cdr.detectChanges();
    }
  }

  guardarSeleccion(): void {
    if (!this.userId) return;

    const idsSeleccionados = this.rssList
      .filter(r => r.seleccionado)
      .map(r => r.id);

    this.authService.setUserRss(this.userId, idsSeleccionados).subscribe({
      next: () => {
        this.router.navigate(['/main']);
      },
      error: (err) => {
        console.error('Error al guardar selección', err);
      }
    });
  }
}