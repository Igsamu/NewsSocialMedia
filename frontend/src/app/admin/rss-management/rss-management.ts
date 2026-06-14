import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../services/admin';

@Component({
  selector: 'app-rss-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './rss-management.html',
  styleUrl: './rss-management.css',
})
export class RssManagement implements OnInit {
  rssList: any[] = [];
  loading = false;

  // Modelo para el formulario de creación
  nuevaRss = {
    medio: '',
    link: '',
    imagen: '',
    categorias: ''
  };

  constructor(
    private readonly adminService: AdminService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarRss();
  }

  cargarRss(): void {
    this.loading = true;
    this.cdr.detectChanges();

    this.adminService.getAllRss().subscribe({
      next: (res) => {
        this.rssList = res.rss || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar RSS:', err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  crearRss(): void {
    // Validación de seguridad extra en cliente
    if (!this.nuevaRss.medio.trim() || !this.nuevaRss.link.trim() || !this.nuevaRss.imagen.trim() || !this.nuevaRss.categorias.trim()) {
      alert('Por favor, rellena todos los campos. Todos son obligatorios.');
      return;
    }

    this.adminService.addRss(this.nuevaRss).subscribe({
      next: () => {
        alert('Fuente RSS añadida correctamente.');
        this.nuevaRss = { medio: '', link: '', imagen: '', categorias: '' }; // Limpiar formulario
        this.cargarRss(); // Recargar tabla
      },
      error: (err) => {
        console.error(err);
        alert('Hubo un error al guardar la fuente RSS.');
      }
    });
  }

  borrarRss(id: number): void {
    if (confirm('¿Estás seguro de que deseas eliminar de forma permanente esta fuente RSS?')) {
      this.adminService.deleteRss(id).subscribe({
        next: () => {
          this.cargarRss();
        },
        error: (err) => {
          console.error(err);
          alert('Error al eliminar la fuente RSS.');
        }
      });
    }
  }
}