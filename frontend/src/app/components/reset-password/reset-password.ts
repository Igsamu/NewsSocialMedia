import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink, Router } from '@angular/router'; // Inyectamos Router para redirigir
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
                    <div class="password-wrapper">
                      <input [type]="showPassword ? 'text' : 'password'" id="password" name="password" [(ngModel)]="password" placeholder="••••••••" required>
                      <button type="button" class="toggle-password" (click)="showPassword = !showPassword">
                        {{ showPassword ? '🙈' : '👁️' }}
                      </button>
                    </div>
                  </div>

                  <div class="input-group">
                    <label for="confirmPassword">Confirmar nueva contraseña</label>
                    <div class="password-wrapper">
                      <input [type]="showConfirmPassword ? 'text' : 'password'" id="confirmPassword" name="confirmPassword" [(ngModel)]="confirmPassword" placeholder="••••••••" required>
                      <button type="button" class="toggle-password" (click)="showConfirmPassword = !showConfirmPassword">
                        {{ showConfirmPassword ? '🙈' : '👁️' }}
                      </button>
                    </div>
                  </div>

                  <button type="submit" class="btn-submit">Guardar contraseña</button>
              </form>
            }

            <a routerLink="/login" class="register-link" style="display: block; margin-top: 15px; text-align: center;">Volver al login</a>
        </div>
    </div>
  `
})
export class ResetPassword implements OnInit {
  password = '';
  confirmPassword = '';
  token = '';
  errorMsg = '';
  successMsg = '';
  
  showPassword = false;
  showConfirmPassword = false;

  private passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';
    if (!this.token) {
      this.errorMsg = 'Enlace inválido o no se encontró el token de seguridad.';
    }
  }

  actualizarPassword() {
    this.errorMsg = '';

    if (!this.passwordRegex.test(this.password)) {
      this.errorMsg = 'La contraseña debe tener al menos 8 caracteres, incluyendo una letra minúscula, una letra mayúscula, un número y un carácter especial.';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMsg = 'Las contraseñas no coinciden.';
      return;
    }
    
    this.authService.resetPassword(this.token, this.password).subscribe({
      next: () => {
        this.successMsg = 'Contraseña actualizada correctamente. Redirigiéndote al login...';
        this.errorMsg = '';
        
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 3000);
      },
      error: (err) => {
        this.errorMsg = err.error?.error || 'El enlace ha caducado o es inválido.';
      }
    });
  }
}