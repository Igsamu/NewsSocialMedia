import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../utils/services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { UserService } from '../../../utils/services/user.service';
import { ThemeToggleComponent } from '../../../components/theme-toggle/theme-toggle';
import { environment } from '../../../utils/environments/environments';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ThemeToggleComponent],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  correo = '';
  password = '';
  errorMsg = '';
  showPassword = false;
  mostrarAviso = signal(true);

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly userService: UserService
  ) { }

  cerrarAviso(): void {
    this.mostrarAviso.set(false);
  }

  probar(): void {
    // Asignamos las variables de Vercel (o vacío si no existen)
    this.correo = environment.testUser;
    this.password = environment.passwordUser;
    
    // Solo ejecutamos el login si las variables tienen contenido
    if (this.correo && this.password) {
      this.login();
    } else {
      this.errorMsg = 'Credenciales de prueba no configuradas en el entorno.';
    }
  }

  login(): void {
    this.authService.login(this.correo, this.password).subscribe({
      next: (res: any) => {
        this.userService.setUserId(res.userId);

        this.userService.fetchUserData(res.userId).subscribe({
          next: () => {
            if (res.rol === 'admin') {
              this.router.navigate(['/admin']);
            } else {
              this.router.navigate(['/main']);
            }
          }
        });
      },
      error: (err) => {
        this.errorMsg = err.error?.error || 'Error de credenciales';
      }
    });
  }
}