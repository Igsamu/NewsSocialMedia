import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { tap, map } from 'rxjs/operators';
import { Usuario } from '../models/usuario.model';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class UserService {
    private userId: number | null = null;
    private currentUser: Usuario | null = null;
    private readonly apiUrl = 'https://newssocialmedia.onrender.com/api';

    constructor(
        private readonly http: HttpClient,
        @Inject(PLATFORM_ID) private readonly platformId: Object
    ) {}

    getUserId(): number | null {
        if (this.userId) return this.userId;
        if (isPlatformBrowser(this.platformId)) {
            const storedId = localStorage.getItem('usuario_id');
            this.userId = storedId ? Number.parseInt(storedId, 10) : null;
            return this.userId;
        }
        return null;
    }

    setUserId(id: number): void {
        this.userId = id;
        if (isPlatformBrowser(this.platformId)) {
            localStorage.setItem('usuario_id', id.toString());
        }
    }

    fetchUserData(userId: number): Observable<Usuario> {
        return this.http.get<{ user: Usuario }>(`${this.apiUrl}/user?userId=${userId}`).pipe(
            map(response => response.user),
            tap(usuario => { this.currentUser = usuario; })
        );
    }

    getUser(): Usuario | null {
        return this.currentUser;
    }

    logout(): void {
        this.userId = null;
        this.currentUser = null;
        if (isPlatformBrowser(this.platformId)) {
            localStorage.removeItem('usuario_id');
        }
    }

    // ==========================================
    // METODOS RECOLOCHADOS DESDE AUTH.SERVICE
    // ==========================================

    // Se renombró a getUserById para evitar conflicto con el getUser() de arriba
    // Coincide con router.get('/user')
    getUserById(userId: number): Observable<any> {
        return this.http.get(`${this.apiUrl}/user`, {
          params: { userId: userId.toString() }
        });
    }

    updateUser(userData: any): Observable<any> {
        return this.http.put(`${this.apiUrl}/update-user`, userData);
    }

    // Coincide con router.get('/rss')
    getRss(): Observable<any> {
        return this.http.get(`${this.apiUrl}/rss`);
    }

    // Coincide con router.post('/add-rss') 
    setUserRss(userId: number, rssIds: number[]): Observable<any> {
        return this.http.post(`${this.apiUrl}/add-rss`, { userId, rssIds });
    }

    // Coincide con router.get('/user-rss')
    getUserRss(userId: number): Observable<{ rss: any[] }> {
        return this.http.get<{ rss: any[] }>(`${this.apiUrl}/user-rss`, {
          params: { userId: userId.toString() }
        });
    }

    getFeedContent(rssUrl: string): Observable<string> {
        return this.http.get(`${this.apiUrl}/proxy-rss?url=${encodeURIComponent(rssUrl)}`, {
          responseType: 'text'
        });
    }
}