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
  cargando = false; // Propiedad para controlar el estado de espera

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly userService: UserService
  ) { }

  cerrarAviso(): void {
    this.mostrarAviso.set(false);
  }

  probar(): void {
    // Al usar constantes locales no modificamos 'this.correo' ni 'this.password',
    // logrando que los inputs del HTML permanezcan completamente vacíos.
    const emailPrueba = environment.testUser;
    const passPrueba = environment.testPassword;

    if (emailPrueba && passPrueba) {
      this.login(emailPrueba, passPrueba);
    } else {
      this.errorMsg = 'Credenciales de prueba no configuradas en el entorno.';
    }
  }

  login(email: string = this.correo, pass: string = this.password): void {
    this.errorMsg = '';
    this.cargando = true; // Activamos el circulito de espera

    this.authService.login(email, pass).subscribe({
      next: (res: any) => {
        this.userService.setUserId(res.userId);

        this.userService.fetchUserData(res.userId).subscribe({
          next: () => {
            this.cargando = false;
            if (res.rol === 'admin') {
              this.router.navigate(['/admin']);
            } else if (res.rol === 'test') {
              this.router.navigate(['/main']);
            } else {
              this.router.navigate(['/main']);
            }
          },
          error: (err) => {
            this.cargando = false; // Desactivamos si falla la carga de datos
            this.errorMsg = err.error?.error || 'Error al obtener datos de usuario';
          }
        });
      },
      error: (err) => {
        this.cargando = false; // Desactivamos si fallan las credenciales
        this.errorMsg = err.error?.error || 'Error de credenciales';
      }
    });
  }
}