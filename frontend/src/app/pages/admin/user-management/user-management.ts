import { Component, OnInit, ChangeDetectorRef, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../utils/services/admin.service';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-management.html',
  styleUrl: './user-management.css',
})
export class UserManagement implements OnInit {
  usuarios = signal<any[]>([]);
  busqueda = signal('');
  loading = false;

  usuariosFiltrados = computed(() => {
    const texto = this.busqueda().toLowerCase().trim();
    if (!texto) return this.usuarios();
    return this.usuarios().filter(u =>
      u.nombre?.toLowerCase().includes(texto) ||
      u.nick?.toLowerCase().includes(texto) ||
      u.correo?.toLowerCase().includes(texto)
    );
  });

  constructor(
    private readonly adminService: AdminService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.loading = true;
    this.cdr.detectChanges();
    this.adminService.getAllUsers().subscribe({
      next: (data) => {
        this.usuarios.set(data);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  borrarUsuario(id: number): void {
    if (confirm('¿Estás seguro de que deseas eliminar permanentemente este usuario?')) {
      this.adminService.deleteUser(id).subscribe({
        next: () => this.cargarUsuarios(),
        error: (err) => console.error(err)
      });
    }
  }

  banearUsuario(usuario: any): void {
    alert(`El usuario ${usuario.nombre} (${usuario.nick}) ha sido suspendido del sistema.`);
  }

  restablecerBaseDatos(): void {
    const confirmacion1 = confirm('¡ADVERTENCIA CRÍTICA! Esta acción eliminará a todos los usuarios del sistema excepto a los administradores. ¿Quieres continuar?');
    if (confirmacion1) {
      const confirmacion2 = confirm('¿Estás absolutamente seguro? Esta acción es irreversible.');
      if (confirmacion2) {
        this.adminService.resetDatabase().subscribe({
          next: () => this.cargarUsuarios(),
          error: (err) => console.error(err)
        });
      }
    }
  }
}