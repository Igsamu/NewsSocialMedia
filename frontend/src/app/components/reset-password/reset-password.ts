import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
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
            } @else if (!token || isTokenExpired) {
              <div style="text-align: center; padding: 10px 0;">
                <p style="color: var(--text-secondary); font-size: 14px; margin-bottom: 20px; line-height: 1.5;">
                  El enlace de recuperación ha caducado o ya ha sido utilizado. Por seguridad, debes solicitar uno nuevo.
                </p>
                <a routerLink="/forgot-password" class="btn-submit" style="display: block; text-decoration: none; text-align: center;">
                  Solicitar nuevo enlace
                </a>
              </div>
            } @else {
              <form (ngSubmit)="actualizarPassword()">
                  
                  <div class="input-group">
                    <label for="password">Contraseña</label>
                    <div class="password-wrapper">
                      <input [type]="showPassword ? 'text' : 'password'" id="password" name="password" [(ngModel)]="password" placeholder="••••••••" required>
                      <button type="button" class="toggle-password" (click)="showPassword = !showPassword" aria-label="Mostrar contraseña">
                        @if (showPassword) {
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                          </svg>
                        } @else {
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                            <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                          </svg>
                        }
                      </button>
                    </div>
                    @if (password.length > 0 && !isPasswordValid) {
                      <span class="field-error">Requiere 8 caracteres, mayúscula, minúscula, número y símbolo</span>
                    }
                  </div>

                  <div class="input-group">
                    <label for="confirmPassword">Repita Contraseña</label>
                    <div class="password-wrapper">
                      <input [type]="showConfirmPassword ? 'text' : 'password'" id="confirmPassword" name="confirmPassword" [(ngModel)]="confirmPassword" placeholder="••••••••" required>
                      <button type="button" class="toggle-password" (click)="showConfirmPassword = !showConfirmPassword" aria-label="Mostrar contraseña">
                        @if (showConfirmPassword) {
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                          </svg>
                        } @else {
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                            <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                          </svg>
                        }
                      </button>
                    </div>
                    @if (confirmPassword.length > 0 && !doPasswordsMatch) {
                      <span class="field-error">Las contraseñas introducidas no coinciden</span>
                    }
                  </div>

                  <button type="submit" class="btn-submit" [disabled]="!isPasswordValid || !doPasswordsMatch">
                    Guardar contraseña
                  </button>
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
  isTokenExpired = false; // Controla si el backend nos rechaza el token

  private passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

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

  get isPasswordValid(): boolean {
    return this.passwordRegex.test(this.password);
  }

  get doPasswordsMatch(): boolean {
    return this.password === this.confirmPassword;
  }

  actualizarPassword() {
    this.errorMsg = '';

    if (!this.isPasswordValid || !this.doPasswordsMatch) {
      this.errorMsg = 'Por favor, corrige los errores del formulario antes de continuar.';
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
        if (err.status === 400 || err.error?.error?.toLowerCase().includes('token')) {
          this.isTokenExpired = true;
          this.errorMsg = 'El token ha expirado.';
        } else {
          this.errorMsg = err.error?.error || 'Ocurrió un error al procesar la solicitud.';
        }
      }
    });
  }
}