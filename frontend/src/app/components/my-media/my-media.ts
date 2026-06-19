import { afterNextRender, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../utils/services/user.service';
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
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);

  rssList = signal<any[]>([]);
  busqueda = signal('');
  loading = signal(true);
  soloSeleccionados = signal(false);
  userId: number | null = null;

  rssFiltrados = computed(() => {
    const term = this.busqueda().toLowerCase().trim();
    const lista = !term
      ? this.rssList()
      : this.rssList().filter(rss => {
          const nombreMedio = (rss.medio || '').toLowerCase();
          const categorias = (rss.categorias || '').toLowerCase();
          return nombreMedio.includes(term) || categorias.includes(term);
        });

    const filtradosPorSeleccion = this.soloSeleccionados()
      ? lista.filter(rss => rss.seleccionado)
      : lista;

    return [...filtradosPorSeleccion].sort((a, b) =>
      (a.medio || '').localeCompare(b.medio || '', 'es')
    );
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
      todas: this.userService.getRss(),
      usuario: this.userService.getUserRss(this.userId)
    }).subscribe({
      next: (res: any) => {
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
    this.userService.setUserRss(this.userId, idsSeleccionados).subscribe({
      next: () => this.router.navigate(['/main']),
      error: (err) => console.error('Error al guardar', err)
    });
  }
}