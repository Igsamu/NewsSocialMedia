import { Injectable, signal, effect } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SettingsService {
  autoUpdate = signal<boolean>(
    typeof window !== 'undefined' 
      ? localStorage.getItem('trenx_auto_update') !== 'false' 
      : true
  );

  constructor() {
    effect(() => {
      if (typeof window !== 'undefined') {
        localStorage.setItem('trenx_auto_update', String(this.autoUpdate()));
      }
    });
  }
}