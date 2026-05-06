import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly baseUrl = 'https://newssocialmedia.onrender.com';

  constructor(private readonly http: HttpClient) {}

    getData(): Observable<any[]> {
      return this.http.get<any[]>(`${this.baseUrl}/datos`);
    }
}