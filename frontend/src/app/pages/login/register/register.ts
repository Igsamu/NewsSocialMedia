import { Component, inject, ChangeDetectorRef, OnDestroy, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../utils/services/auth.service';
import { UserService } from '../../../utils/services/user.service';
import { firstValueFrom } from 'rxjs';
import { ThemeToggleComponent } from '../../../components/theme-toggle/theme-toggle';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule, ThemeToggleComponent],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register implements OnDestroy {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly userService = inject(UserService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly zone = inject(NgZone);

  nombre = '';
  nick = '';
  fechaNacimiento = '';
  correo = '';
  password = '';
  confirmPassword = '';
  errorMsg = '';

  codigoEnviado = false;
  codigoIntroducido = '';
  tokenTemporal = '';
  datosPendientes: any = null;
  showPassword = false;
  showConfirmPassword = false;

  contadorReenvio = 60;
  private intervaloId: any = null;

  ngOnDestroy() {
    this.limpiarIntervalo();
  }

  async register() {
    this.errorMsg = '';
    
    if (!this.validarTodo()) {
      this.errorMsg = 'Por favor, revisa los errores en el formulario';
      return;
    }

    try {
      const emailRes: any = await firstValueFrom(this.authService.getEmail(this.correo));
      if (emailRes && emailRes.exists === true) { 
        this.errorMsg = 'El correo ya está registrado'; 
        return; 
      }

      const nickFinal = this.nick?.trim() || null;
      if (nickFinal) {
        const nickRes: any = await firstValueFrom(this.authService.getNicks(nickFinal));
        if (nickRes && nickRes.exists === true) { 
          this.errorMsg = 'Nick no disponible'; 
          return; 
        }
      }

      const respuesta: any = await firstValueFrom(this.authService.iniciarRegistro({
        nombre: this.nombre,
        nick: nickFinal,
        fechaNacimiento: this.fechaNacimiento,
        correo: this.correo,
        password: this.password
      }));
      
      if (respuesta && respuesta.tokenTemporal) {
        this.tokenTemporal = respuesta.tokenTemporal;
        this.datosPendientes = respuesta.datosPendientes;
        
        setTimeout(() => {
          this.codigoEnviado = true;
          this.iniciarCuentaAtras();
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        }, 0);
      } else {
        this.errorMsg = "El servidor no devolvió el token de verificación.";
      }

    } catch (error: any) {
      this.errorMsg = error?.error?.error || 'Error al conectar con el servidor de Render.';
    }
  }

  async reenviarCodigo() {
    if (this.contadorReenvio > 0) return;
    this.errorMsg = '';

    try {
      const respuesta: any = await firstValueFrom(this.authService.iniciarRegistro({
        nombre: this.nombre,
        nick: this.nick?.trim() || null,
        fechaNacimiento: this.fechaNacimiento,
        correo: this.correo,
        password: this.password
      }));

      if (respuesta && respuesta.tokenTemporal) {
        this.tokenTemporal = respuesta.tokenTemporal;
        this.iniciarCuentaAtras();
        this.cdr.detectChanges();
      } else {
        this.errorMsg = "No se pudo generar un nuevo código.";
      }
    } catch (error: any) {
      this.errorMsg = error?.error?.error || 'Error al reenviar el código.';
    }
  }

  private iniciarCuentaAtras() {
    this.limpiarIntervalo();
    this.contadorReenvio = 60;
    this.intervaloId = setInterval(() => {
      if (this.contadorReenvio > 0) {
        this.contadorReenvio--;
        this.cdr.markForCheck();
        this.cdr.detectChanges();
      } else {
        this.limpiarIntervalo();
      }
    }, 1000);
  }

  private limpiarIntervalo() {
    if (this.intervaloId) {
      clearInterval(this.intervaloId);
      this.intervaloId = null;
    }
  }

  async verificarCodigo() {
    if (!this.codigoIntroducido) { this.errorMsg = 'Introduce el código'; return; }

    try {
      const respuesta: any = await firstValueFrom(this.authService.verificarCodigo({
        codigoIntroducido: this.codigoIntroducido,
        tokenTemporal: this.tokenTemporal,
        datosUsuario: this.datosPendientes
      }));

      if (respuesta && respuesta.success) {
        this.userService.setUserId(respuesta.userId);
        this.router.navigate(['/rss-selection']);
      } else {
        this.errorMsg = 'No se pudo verificar el código';
      }
    } catch (error: any) {
      this.errorMsg = error?.error?.error || 'Código incorrecto o expirado';
    }
  }

  private validarTodo(): boolean {
    return (
      this.nombre !== '' &&
      this.isValidDate(this.fechaNacimiento) &&
      this.isValidEmail(this.correo) &&
      this.isValidPassword(this.password) &&
      this.isValidPasswordsMatch(this.password, this.confirmPassword)
    );
  }

  isValidEmail(email: string): boolean { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }
  
  isValidPassword(password: string): boolean { 
    return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(password); 
  }

  isValidPasswordsMatch(password: string, confirmPassword: string): boolean {
    return password === confirmPassword;
  }

  esAnteriorA1900(dateString: string): boolean {
    if (!dateString) return false;
    const birthDate = new Date(dateString);
    return birthDate.getFullYear() < 1900;
  }

  isValidDate(dateString: string): boolean {
    if (!dateString || this.esAnteriorA1900(dateString)) return false;
    const today = new Date();
    const birthDate = new Date(dateString);
    if (birthDate > today) return false;
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
    return age >= 16;
  }
}