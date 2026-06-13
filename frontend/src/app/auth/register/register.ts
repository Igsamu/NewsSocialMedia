import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { firstValueFrom } from 'rxjs';
import { UserService } from '../../utils/userService';
import { ThemeToggleComponent } from '../../components/theme-toggle/theme-toggle';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule, ThemeToggleComponent],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  nombre: string = '';
  nick: string = '';
  fechaNacimiento: string = '';
  correo: string = '';
  password: string = '';
  confirmPassword: string = '';
  errorMsg: string = '';

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly userService: UserService,
    @Inject(PLATFORM_ID) private readonly platformId: Object
  ) {}

  isValidEmail(email: string): boolean {
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regexEmail.test(email);
  }

  isValidPassword(password: string): boolean {
    const regexPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return regexPassword.test(password);
  }

  isValidDate(dateString: string): boolean {
    if (!dateString) return false;
    const today = new Date();
    const birthDate = new Date(dateString);
    if (birthDate > today) return false;

    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age >= 16;
  }

  isValidPasswordsMatch(password: string, confirmPassword: string): boolean {
    return password === confirmPassword;
  }

  async register() {
    this.errorMsg = '';

    if (!this.validarTodo()) {
      this.errorMsg = 'Por favor, revisa los errores en el formulario';
      return;
    }

    try {
      const emailRes: any = await firstValueFrom(this.authService.getEmail(this.correo));
      if (emailRes.exists) {
        this.errorMsg = 'El correo ya está registrado en nuestra plataforma';
        return;
      }

      const nickFinal = (this.nick && this.nick.trim() !== '') ? this.nick.trim() : null;
      if (nickFinal) {
        const nickRes: any = await firstValueFrom(this.authService.getNicks(nickFinal));
        if (nickRes.exists) {
          this.errorMsg = 'El nombre de usuario (nick) no está disponible';
          return;
        }
      }

      const respuesta: any = await firstValueFrom(
        this.authService.register({
          nombre: this.nombre,
          nick: nickFinal,
          fechaNacimiento: this.fechaNacimiento,
          correo: this.correo,
          password: this.password
        })
      );

      this.finalizarRegistro(respuesta);

    } catch (error) {
      console.error(error);
      this.errorMsg = 'Error crítico en el servidor de autenticación';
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

  private finalizarRegistro(respuesta: any) {
    const id = respuesta?.userId || respuesta?.idUsuario;
    if (id) {
      if (this.userService) {
        this.userService.setUserId(id);
      }
      
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem('usuario_id', id.toString());
      }
      this.router.navigate(['/rss-selection']);
    }
  }
}