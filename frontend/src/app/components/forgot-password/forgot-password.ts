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
    <div id="login-container"> 
      <div class="login-box">
          <h1>Recuperar contraseña</h1>
          <p class="subtitle">Introduce tu correo y te enviaremos un enlace si existe una cuenta asociada.</p>
          
          <form (ngSubmit)="enviar()">
              <div class="input-group">
                <label for="correo">Correo</label>
                <input type="email" id="correo" [(ngModel)]="correo" name="correo" required placeholder="ejemplo@correo.com" [disabled]="enviado">
              </div>
              
              @if (!enviado) {
                <button type="submit" class="btn-submit" [disabled]="!correo">
                  Enviar enlace
                </button>
              }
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
  enviado = false;

  constructor(private authService: AuthService) {}

  enviar() {
    if (!this.correo) return;
    
    this.enviado = true;
    this.mensaje = 'Si tu correo existe en nuestra base de datos, recibirás un email.';

    this.authService.requestPasswordReset(this.correo).subscribe({
      next: () => {
        // No necesitamos hacer nada aquí, el mensaje ya está puesto
      },
      error: () => {
        // Aunque falle o de error por seguridad dejamos el mismo mensaje
      }
    });
  }
}