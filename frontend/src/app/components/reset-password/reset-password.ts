import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../utils/services/auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [FormsModule, RouterLink],
  styleUrl: './reset-password.css',
  template: `
    <div id="login-container">
        <div class="login-box">
            <h1>Nueva contraseña</h1>
            <p class="subtitle">Introduce tu nueva contraseña a continuación.</p>

            @if (errorMsg) {
              <div class="error-banner">
                  <span class="error-icon">⚠</span> {{ errorMsg }}
              </div>
            }
            
            @if (successMsg) {
              <div class="success-banner" style="background: rgba(34, 197, 94, 0.1); border: 1px solid rgba(34, 197, 94, 0.2); color: #22c55e; padding: 12px; margin-bottom: 20px; font-size: 13px;">
                  {{ successMsg }}
              </div>
            } @else if (!token) {
              <p style="color: var(--text-secondary); text-align: center; font-size: 13px;">Solicita un nuevo enlace de recuperación.</p>
            } @else {
              <form (ngSubmit)="actualizarPassword()">
                  <div class="input-group">
                    <label for="password">Nueva contraseña</label>
                    <input type="password" id="password" name="password" [(ngModel)]="password" placeholder="••••••••" required minlength="6">
                  </div>
                  <button type="submit">Guardar contraseña</button>
              </form>
            }

            <a routerLink="/login" class="register-link" style="display: block; margin-top: 15px; text-align: center;">Volver al login</a>
        </div>
    </div>
  `
})
export class ResetPassword implements OnInit {
  password = '';
  token = '';
  errorMsg = '';
  successMsg = '';

  constructor(
    private route: ActivatedRoute,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';
    if (!this.token) {
      this.errorMsg = 'Enlace inválido o no se encontró el token de seguridad.';
    }
  }

  actualizarPassword() {
    if (!this.token || this.password.length < 6) {
      this.errorMsg = 'La contraseña debe tener al menos 6 caracteres.';
      return;
    }
    
    this.authService.resetPassword(this.token, this.password).subscribe({
      next: () => {
        this.successMsg = 'Contraseña actualizada correctamente. Ya puedes iniciar sesión.';
        this.errorMsg = '';
      },
      error: (err) => {
        this.errorMsg = err.error?.error || 'El enlace ha caducado o es inválido.';
      }
    });
  }
}