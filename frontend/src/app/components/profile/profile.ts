import { afterNextRender, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UserService } from '../../utils/services/user.service';
import { AuthService } from '../../utils/services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile {
  private readonly userService = inject(UserService);
  private readonly authService = inject(AuthService);

  usuario = signal<any>({});
  modoEdicion = signal(false);
  loading = signal(true);
  errorMsg = '';
  
  oldPass = '';
  newPass = '';
  confirmPass = '';
  showOld = false;
  showNew = false;
  showConfirm = false;

  passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

  constructor() {
    afterNextRender(() => {
      const idGuardado = localStorage.getItem('usuario_id');
      if (idGuardado) this.cargarDatos(Number(idGuardado));
      else this.loading.set(false);
    });
  }

  cargarDatos(id: number) {
    this.userService.getUserById(id).subscribe({
      next: (res) => {
        const datos = res?.user;
        if (datos) {
          if (datos.fecha_nacimiento) datos.fecha_nacimiento = new Date(datos.fecha_nacimiento).toISOString().split('T')[0];
          this.usuario.set(datos);
          this.loading.set(false);
        }
      },
      error: () => this.loading.set(false)
    });
  }

  get isPasswordValid() { return this.passwordRegex.test(this.newPass); }
  get doPasswordsMatch() { return this.newPass === this.confirmPass; }

  guardarCambios() {
    this.errorMsg = '';
    this.authService.getNicks(this.usuario().nick).subscribe({
      next: (exists) => {
        if (!exists) {
          this.errorMsg = 'El nick ya está en uso.';
          return;
        }
        if (this.newPass && (!this.isPasswordValid || !this.doPasswordsMatch)) {
          this.errorMsg = 'Error en la nueva contraseña.';
          return;
        }
        const data = { ...this.usuario(), oldPass: this.oldPass, newPass: this.newPass };
        this.userService.updateUser(data).subscribe({
          next: () => {
            this.modoEdicion.set(false);
            this.oldPass = this.newPass = this.confirmPass = '';
          },
          error: (err) => this.errorMsg = err.error?.error || 'Error al actualizar.'
        });
      }
    });
  }

  cancelarEdicion() {
    this.modoEdicion.set(false);
    this.errorMsg = '';
    this.oldPass = this.newPass = this.confirmPass = '';
    this.cargarDatos(this.usuario()?.id);
  }
}