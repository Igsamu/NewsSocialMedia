import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';
import { Router, RouterLink } from '@angular/router';
import { UserService } from '../../utils/userService';
import { ThemeToggleComponent } from '../../components/theme-toggle/theme-toggle';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ThemeToggleComponent],
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
})
export class Login {
  correo = '';
  password = '';
  errorMsg = ''; // Control de errores integrado en la UI

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly userService: UserService
  ) { }

  login(): void {
    this.errorMsg = ''; // Resetear errores al hacer intento

    if (!this.correo || !this.password) {
      this.errorMsg = 'Todos los campos son obligatorios';
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.correo)) {
      this.errorMsg = 'El correo electrónico no es válido';
      return;
    }

    this.authService.login(this.correo, this.password).subscribe({
      next: (res: any) => {
        console.log('Login correcto');
        if (res.userId) {
          this.userService.setUserId(res.userId);
        }
        this.router.navigate(['/main']);
      },
      error: (err) => {
        this.errorMsg = err.error?.error || 'Error de credenciales';
      }
    });
  }
}