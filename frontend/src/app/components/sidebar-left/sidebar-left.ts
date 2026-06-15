import { Component, inject, signal, afterNextRender } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle';
import { AuthService } from '../../utils/services/auth.service';
import { UserService } from '../../utils/services/user.service';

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
  imports: [RouterLink, RouterLinkActive, ThemeToggleComponent],
  templateUrl: './sidebar-left.html',
  styleUrl: './sidebar-left.css',
})
export class SidebarLeft {
  private readonly router = inject(Router);
  private readonly userService = inject(UserService);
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

      this.userService.getUserById(userId).subscribe({
        next: (res) => {
          this.usuarioActivo.set(res.user);
        },
        error: (err) => console.error(err)
      });
    }
  }

  logout() {
    localStorage.removeItem('usuario_id');
    this.router.navigate(['/login']);
  }
}