import { Component, OnInit, ChangeDetectorRef, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../utils/services/admin.service';
import { DialogService } from '../../../utils/services/dialog.service';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-management.html',
  styleUrl: './user-management.css',
})
export class UserManagement implements OnInit {
  private readonly dialogService = inject(DialogService);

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

  async borrarUsuario(id: number): Promise<void> {
    const confirmado = await this.dialogService.confirm({
      titulo: 'Eliminar usuario',
      mensaje: '¿Estás seguro de que deseas eliminar permanentemente este usuario?',
      tipo: 'danger',
      textoConfirmar: 'Eliminar'
    });

    if (confirmado) {
      this.adminService.deleteUser(id).subscribe({
        next: () => this.cargarUsuarios(),
        error: (err) => console.error(err)
      });
    }
  }

  async banearUsuario(usuario: any): Promise<void> {
    await this.dialogService.alert({
      titulo: 'Usuario suspendido',
      mensaje: `El usuario ${usuario.nombre} (${usuario.nick}) ha sido suspendido del sistema.`
    });
  }

  async restablecerBaseDatos(): Promise<void> {
    const primeraConfirmacion = await this.dialogService.confirm({
      titulo: 'Advertencia crítica',
      mensaje: 'Esta acción eliminará a todos los usuarios del sistema excepto a los administradores. ¿Quieres continuar?',
      tipo: 'danger',
      textoConfirmar: 'Continuar'
    });

    if (!primeraConfirmacion) return;

    const segundaConfirmacion = await this.dialogService.confirm({
      titulo: 'Confirmación final',
      mensaje: '¿Estás absolutamente seguro? Esta acción es irreversible.',
      tipo: 'danger',
      textoConfirmar: 'Sí, restablecer'
    });

    if (segundaConfirmacion) {
      this.adminService.resetDatabase().subscribe({
        next: () => this.cargarUsuarios(),
        error: (err) => console.error(err)
      });
    }
  }
}