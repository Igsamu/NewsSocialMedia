import { Component, OnInit, signal, inject, afterNextRender } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UserService } from '../../utils/userService';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.html',
  styleUrls: ['./profile.css']
})
export class Profile implements OnInit {
  private readonly userService = inject(UserService);
  private readonly authService = inject(AuthService);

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

  ngOnInit(): void {
    // Dejamos vacío o para lógica que no dependa del DOM/Storage
  }

  cargarDatos(id: number) {
    this.authService.getUser(id).subscribe({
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
    this.authService.updateUser(this.usuario()).subscribe({
      next: () => {
        this.modoEdicion.set(false);
        alert('Perfil actualizado');
      },
      error: (err) => console.error(err)
    });
  }

  cancelarEdicion() {
    this.modoEdicion.set(false);
    this.cargarDatos(this.usuario()?.id);
  }
}