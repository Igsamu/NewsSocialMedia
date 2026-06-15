import { afterNextRender, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UserService } from '../../utils/services/user.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile {
  private readonly userService = inject(UserService);

  usuario = signal<any>({});
  modoEdicion = signal(false);
  loading = signal(true);

  constructor() {
    afterNextRender(() => {
      const idGuardado = localStorage.getItem('usuario_id');
      if (idGuardado) {
        this.cargarDatos(Number(idGuardado));
      } else {
        this.loading.set(false);
      }
    });
  }

  cargarDatos(id: number) {
    this.userService.getUserById(id).subscribe({
      next: (res) => {
        const datos = res?.user;
        if (datos) {
          if (datos.fecha_nacimiento) {
            datos.fecha_nacimiento = new Date(datos.fecha_nacimiento).toISOString().split('T')[0];
          }
          this.usuario.set(datos);
          this.loading.set(false);
        }
      },
      error: () => this.loading.set(false)
    });
  }

  guardarCambios() {
    this.userService.updateUser(this.usuario()).subscribe({
      next: () => {
        this.modoEdicion.set(false);
      },
      error: (err) => console.error(err)
    });
  }

  cancelarEdicion() {
    this.modoEdicion.set(false);
    this.cargarDatos(this.usuario()?.id);
  }
}