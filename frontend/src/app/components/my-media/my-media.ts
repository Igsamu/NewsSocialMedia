import { afterNextRender, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../auth/auth.service';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-my-media',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './my-media.html',
  styleUrl: './my-media.css',
})
export class MyMedia {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  rssList = signal<any[]>([]);
  busqueda = signal('');
  loading = signal(true);
  userId: number | null = null;

  // BUSCADOR ACTUALIZADO: Ahora busca en 'medio' y en 'categorias'
  rssFiltrados = computed(() => {
    const term = this.busqueda().toLowerCase().trim();
    
    if (!term) return this.rssList();

    return this.rssList().filter(rss => {
      const nombreMedio = (rss.medio || '').toLowerCase();
      // Obtenemos las categorías de la nueva columna de tu BD
      const categorias = (rss.categorias || '').toLowerCase();
      
      return nombreMedio.includes(term) || categorias.includes(term);
    });
  });

  constructor() {
    afterNextRender(() => {
      const idStr = localStorage.getItem('usuario_id');
      this.userId = idStr ? Number(idStr) : null;
      if (this.userId) {
        this.cargarDatos();
      } else {
        this.loading.set(false);
      }
    });
  }

  private cargarDatos() {
    if (!this.userId) return;

    forkJoin({
      todas: this.authService.getRss(),
      usuario: this.authService.getUserRss(this.userId)
    }).subscribe({
      next: (res: any) => {
        // Asegúrate de que tu Backend ahora envíe la columna 'categorias'
        const todas = res.todas?.rss || res.todas || [];
        const usuario = res.usuario?.rss || res.usuario || [];

        const idsUsuario = new Set(usuario.map((r: any) => r.id));

        const listaFinal = todas.map((rss: any) => ({
          ...rss,
          seleccionado: idsUsuario.has(rss.id)
        }));

        this.rssList.set(listaFinal);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error al cargar datos', err);
        this.loading.set(false);
      }
    });
  }

  toggleSeleccion(id: number) {
    this.rssList.update(actual => actual.map(rss =>
      rss.id === id ? { ...rss, seleccionado: !rss.seleccionado } : rss
    ));
  }

  guardar() {
    if (!this.userId) return;

    const idsSeleccionados = this.rssList()
      .filter(r => r.seleccionado)
      .map(r => r.id);

    this.authService.setUserRss(this.userId, idsSeleccionados).subscribe({
      next: () => {
        alert('Fuentes actualizadas');
        this.router.navigate(['/main']);
      },
      error: (err) => console.error('Error al guardar', err)
    });
  }
}