import { Component, inject, ChangeDetectorRef } from '@angular/core';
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
export class Register {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly userService = inject(UserService);
  private readonly cdr = inject(ChangeDetectorRef); // Inyección para forzar actualización de vista

  // Estados del formulario
  nombre = '';
  nick = '';
  fechaNacimiento = '';
  correo = '';
  password = '';
  confirmPassword = '';
  errorMsg = '';

  // Estados de verificación
  codigoEnviado = false;
  codigoIntroducido = '';
  tokenTemporal = '';
  datosPendientes: any = null;

  async register() {
    this.errorMsg = '';
    if (!this.validarTodo()) {
      this.errorMsg = 'Por favor, revisa los errores en el formulario';
      return;
    }

    try {
      // 1. Validaciones previas
      const emailRes: any = await firstValueFrom(this.authService.getEmail(this.correo));
      if (emailRes.exists) { this.errorMsg = 'El correo ya está registrado'; return; }

      const nickFinal = this.nick?.trim() || null;
      if (nickFinal) {
        const nickRes: any = await firstValueFrom(this.authService.getNicks(nickFinal));
        if (nickRes.exists) { this.errorMsg = 'Nick no disponible'; return; }
      }

      // 2. Iniciar registro
      const respuesta: any = await firstValueFrom(this.authService.iniciarRegistro({
        nombre: this.nombre,
        nick: nickFinal,
        fechaNacimiento: this.fechaNacimiento,
        correo: this.correo,
        password: this.password
      }));

      // 3. Actualizar estado y forzar refresco de UI
      if (respuesta && respuesta.tokenTemporal) {
        this.tokenTemporal = respuesta.tokenTemporal;
        this.datosPendientes = respuesta.datosPendientes;
        this.codigoEnviado = true;
        this.cdr.detectChanges(); // <--- IMPORTANTE: Fuerza el cambio al bloque @else en HTML
      } else {
        this.errorMsg = "Error en la respuesta del servidor";
      }

    } catch (error) {
      console.error("Error completo:", error);
      this.errorMsg = 'Error al iniciar el registro. Revisa la consola.';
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

      if (respuesta.success) {
        this.userService.setUserId(respuesta.userId);
        this.router.navigate(['/rss-selection']);
      }
    } catch (error) {
      this.errorMsg = 'Código incorrecto o expirado';
    }
  }

  // Helpers de validación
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

  isValidDate(dateString: string): boolean {
    if (!dateString) return false;
    const today = new Date();
    const birthDate = new Date(dateString);
    if (birthDate > today) return false;
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
    return age >= 16;
  }
}