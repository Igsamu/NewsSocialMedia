import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiUrl = 'https://newssocialmedia.onrender.com/api/users';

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

  // 5. Coincide con router.get('/rss')
  getRss(): Observable<any> {
    return this.http.get(`${this.apiUrl}/rss`);
  }

  // 6. Coincide con router.get('/user')
  getUser(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/user`, {
      params: { userId: userId.toString() }
    });
  }

  // 7. Coincide con router.post('/add-rss') 
  setUserRss(userId: number, rssIds: number[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/add-rss`, { userId, rssIds });
  }

  // En AuthService
  updateUser(userData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/update-user`, userData);
  }

  // 8. Coincide con router.get('/user-rss')
  getUserRss(userId: number): Observable<{ rss: any[] }> {
    return this.http.get<{ rss: any[] }>(`${this.apiUrl}/user-rss`, {
      params: { userId: userId.toString() }
    });
  }

  getFeedContent(rssUrl: string): Observable<string> {
    return this.http.get(`https://newssocialmedia.onrender.com/api/proxy-rss?url=${encodeURIComponent(rssUrl)}`, {
      responseType: 'text'
    });
  }
}