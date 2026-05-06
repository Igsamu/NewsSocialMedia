import { Injectable, signal, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly platformId = inject(PLATFORM_ID);
  isDarkMode = signal<boolean>(true);

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.loadTheme();
    }
  }

  toggleTheme(): void {
    this.isDarkMode.set(!this.isDarkMode());
    this.applyTheme();
    this.saveTheme();
  }

  private applyTheme(): void {
    if (isPlatformBrowser(this.platformId)) {
      if (this.isDarkMode()) {
        document.body.classList.remove('light-theme');
      } else {
        document.body.classList.add('light-theme');
      }
    }
  }

  private saveTheme(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('theme_preference', this.isDarkMode() ? 'dark' : 'light');
    }
  }

  private loadTheme(): void {
    const saved = localStorage.getItem('theme_preference');
    if (saved === 'light') {
      this.isDarkMode.set(false);
      this.applyTheme();
    }
  }
}