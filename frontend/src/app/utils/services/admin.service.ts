import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AdminStats } from '../models/admin.model';

@Injectable({ 
  providedIn: 'root' 
})
export class AdminService {
  private readonly apiUrl = 'https://newssocialmedia.onrender.com/api';

  constructor(private readonly http: HttpClient) {}

  getAllUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/users`);
  }

  deleteUser(userId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/user/${userId}`);
  }

  getTotalUsers(): Observable<{ total: number }> {
    return this.http.get<{ total: number }>(`${this.apiUrl}/stats/users`);
  }

  getRssStats(): Observable<AdminStats> {
    return this.http.get<AdminStats>(`${this.apiUrl}/stats/rss`);
  }

  getDbStatus(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/db-check`);
  }

  resetDatabase(): Observable<any> {
    return this.http.post(`${this.apiUrl}/reset-db`, {});
  }

  getAllRss(): Observable<{ rss: any[] }> {
    return this.http.get<{ rss: any[] }>(`${this.apiUrl}/rss`);
  }

  addRss(rssData: { medio: string; link: string; imagen: string; categorias: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/rss`, rssData);
  }

  deleteRss(rssId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/rss/${rssId}`);
  }
}