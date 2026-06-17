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
            
            @if (successMsg) {
              <div class="success-banner" style="background: rgba(34, 197, 94, 0.1); border: 1px solid rgba(34, 197, 94, 0.2); color: #22c55e; padding: 12px; margin-bottom: 20px; font-size: 13px; text-align: center;">
                  {{ successMsg }}
              </div>
            } @else if (!token || isTokenExpired) {
              <div style="text-align: center; padding: 10px 0;">
                <p style="color: var(--text-secondary); font-size: 14px; margin-bottom: 20px; line-height: 1.5;">
                  El enlace ha caducado o ya ha sido utilizado. Por seguridad, debes solicitar uno nuevo.
                </p>
                <a routerLink="/forgot-password" class="btn-submit" style="display: block; text-decoration: none; text-align: center;">
                  Solicitar nuevo enlace
                </a>
              </div>
            } @else {
              <p class="subtitle">Introduce tu nueva contraseña a continuación.</p>
              
              @if (errorMsg) {
                <div class="error-banner">
                    <span class="error-icon">⚠</span> {{ errorMsg }}
                </div>
              }

              <form (ngSubmit)="actualizarPassword()">
                  <div class="input-group">
                    <label for="password">Contraseña</label>
                    <div class="password-wrapper">
                      <input [type]="showPassword ? 'text' : 'password'" id="password" name="password" [(ngModel)]="password" placeholder="••••••••" required [disabled]="procesando">
                      <button type="button" class="toggle-password" (click)="showPassword = !showPassword" [disabled]="procesando">
                         {{ showPassword ? 'Ocultar' : 'Ver' }}
                      </button>
                    </div>
                    @if (password.length > 0 && !isPasswordValid) {
                      <span class="field-error">Requiere 8 caracteres, mayúscula, minúscula, número y símbolo</span>
                    }
                  </div>

                  <div class="input-group">
                    <label for="confirmPassword">Repita Contraseña</label>
                    <div class="password-wrapper">
                      <input [type]="showConfirmPassword ? 'text' : 'password'" id="confirmPassword" name="confirmPassword" [(ngModel)]="confirmPassword" placeholder="••••••••" required [disabled]="procesando">
                      <button type="button" class="toggle-password" (click)="showConfirmPassword = !showConfirmPassword" [disabled]="procesando">
                         {{ showConfirmPassword ? 'Ocultar' : 'Ver' }}
                      </button>
                    </div>
                    @if (confirmPassword.length > 0 && !doPasswordsMatch) {
                      <span class="field-error">Las contraseñas no coinciden</span>
                    }
                  </div>

                  <button type="submit" class="btn-submit" [disabled]="!isPasswordValid || !doPasswordsMatch || procesando">
                    {{ procesando ? 'Guardando...' : 'Guardar contraseña' }}
                  </button>
              </form>
            }

            @if (!successMsg) {
               <a routerLink="/login" class="register-link" style="display: block; margin-top: 15px; text-align: center;">Volver al login</a>
            }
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
  procesando = false; 
  
  showPassword = false;
  showConfirmPassword = false;
  isTokenExpired = false;

  private passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

  constructor(private route: ActivatedRoute, private router: Router, private authService: AuthService) {}

  ngOnInit() {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';
  }

  get isPasswordValid() { return this.passwordRegex.test(this.password); }
  get doPasswordsMatch() { return this.password === this.confirmPassword; }

  actualizarPassword() {
    this.procesando = true;
    this.errorMsg = '';
    
    this.authService.resetPassword(this.token, this.password).subscribe({
      next: () => {
        this.successMsg = 'Contraseña actualizada. Redirigiendo al login...';
        setTimeout(() => this.router.navigate(['/login']), 2000);
      },
      error: (err) => {
        this.procesando = false;
        if (err.status === 400 || err.error?.error?.toLowerCase().includes('token')) {
          this.isTokenExpired = true;
        } else {
          this.errorMsg = err.error?.error || 'Ocurrió un error al guardar.';
        }
      }
    });
  }
}