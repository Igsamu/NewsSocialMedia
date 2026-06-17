import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiUrl = 'https://newssocialmedia.onrender.com/api';

  constructor(private readonly http: HttpClient) { }

  // 1. Coincide con router.post('/login')
  login(correo: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, { correo, password });
  }

  // 2. Coincide con router.post('/register')
  register(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, data);
  }

  // 3. Coincide con router.get('/nicks')
  getNicks(nick: string): Observable<{ exists: boolean }> {
    return this.http.get<{ exists: boolean }>(`${this.apiUrl}/nicks`, {
      params: { nick }
    });
  }

  // 4. Coincide con router.get('/check-email')
  getEmail(email: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/check-email`, {
      params: { correo: email }
    });
  }

  // 5. Coincide con router.post('/verify-code')
  iniciarRegistro(datos: any) {
    return this.http.post(`${this.apiUrl}/register`, datos);
  }

  // 6. Coincide con router.post('/request-password-reset')
  verificarCodigo(datos: { codigoIntroducido: string, tokenTemporal: string, datosUsuario: any }) {
    return this.http.post(`${this.apiUrl}/verify-code`, datos);
  }

  // 7. Coincide con router.post('/forgot-password')
  requestPasswordReset(correo: string) {
    return this.http.post(`${this.apiUrl}/forgot-password`, { correo });
  }
  
  // 8. Coincide con router.post('/reset-password')
  resetPassword(token: string, password: string) {
    return this.http.post(`${this.apiUrl}/reset-password`, { token, password });
  }
}