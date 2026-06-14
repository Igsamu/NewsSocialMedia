import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { tap, map } from 'rxjs/operators';
import { Usuario } from '../auth/models/usuario';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class UserService {
    private userId: number | null = null;
    private currentUser: Usuario | null = null;
    private readonly apiUrl = 'https://newssocialmedia.onrender.com/api/user';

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
        return this.http.get<{ user: Usuario }>(`${this.apiUrl}?userId=${userId}`).pipe(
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
}