import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../utils/services/auth.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [FormsModule, RouterLink],
  styleUrl: './forgot-password.css',
  template: `
    <div id="login-container"> <div class="login-box">
          <h1>Recuperar contraseña</h1>
          <p class="subtitle">Introduce tu correo y te enviaremos un enlace si existe una cuenta asociada.</p>
          
          <form (ngSubmit)="enviar()">
              <div class="input-group">
                <label>Correo</label>
                <input type="email" [(ngModel)]="correo" name="correo" required placeholder="ejemplo@correo.com">
              </div>
              <button type="submit">Enviar enlace</button>
          </form>

          @if (mensaje) {
              <p class="status-msg">{{ mensaje }}</p>
          }

          <a routerLink="/login" class="register-link">Volver al login</a>
      </div>
    </div>
  `
})
export class ForgotPassword {
  correo = '';
  mensaje = '';

  constructor(private authService: AuthService) {}

  enviar() {
    this.authService.requestPasswordReset(this.correo).subscribe({
      next: () => this.mensaje = 'Si tu correo existe en nuestra base de datos, recibirás un email.',
      error: () => this.mensaje = 'Si tu correo existe en nuestra base de datos, recibirás un email.'
    });
  }
}