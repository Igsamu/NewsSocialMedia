import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeService } from '../../utils/theme.service';

@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button class="toggle-btn" (click)="cambiarTema()" title="Cambiar tema">
      @if (themeService.isDarkMode()) {
        <span>☀️ Modo Claro</span>
      } @else {
        <span>🌙 Modo Oscuro</span>
      }
    </button>
  `,
  styles: [`
    .toggle-btn {
      background: transparent;
      border: 1px solid var(--border-color);
      color: var(--text-color);
      padding: 8px 16px;
      border-radius: 20px;
      cursor: pointer;
      font-weight: 600;
      font-family: inherit;
      transition: background-color 0.2s, color 0.2s;
    }
    .toggle-btn:hover {
      background-color: var(--hover-bg);
    }
  `]
})
export class ThemeToggleComponent {
  public readonly themeService = inject(ThemeService);

  cambiarTema() {
    this.themeService.toggleTheme();
  }
}