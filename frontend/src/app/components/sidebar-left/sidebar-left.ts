import { Component, inject, signal, afterNextRender } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../auth/auth.service';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle';

interface UsuarioData {
  id: number;
  nombre: string;
  nick: string;
  correo: string;
  fecha_nacimiento: string;
}

@Component({
  selector: 'app-sidebar-left',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, ThemeToggleComponent],
  templateUrl: './sidebar-left.html',
  styleUrl: './sidebar-left.css',
})
export class SidebarLeft {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  usuarioActivo = signal<UsuarioData | undefined>(undefined);

  constructor() {
    afterNextRender(() => {
      this.recuperarUsuario();
    });
  }

  private recuperarUsuario() {
    const idGuardado = localStorage.getItem('usuario_id');
    
    if (idGuardado) {
      const userId = Number(idGuardado);

      this.authService.getUser(userId).subscribe({
        next: (res) => {
          this.usuarioActivo.set(res.user);
          console.log('Datos cargados:', this.usuarioActivo());
        },
        error: (err) => console.error('Error:', err)
      });
    }
  }

  logout() {
    localStorage.removeItem('usuario_id');
    this.router.navigate(['/login']);
  }
}