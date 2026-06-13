import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeService } from '../../utils/theme.service';

@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button class="toggle-btn" (click)="cambiarTema()" [attr.aria-label]="themeService.isDarkMode() ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'">
      @if (themeService.isDarkMode()) {
        <span class="btn-content">
          <span class="icon">☀️</span>
          <span class="label">Modo Claro</span>
        </span>
      } @else {
        <span class="btn-content">
          <span class="icon">🌙</span>
          <span class="label">Modo Oscuro</span>
        </span>
      }
    </button>
  `,
  styles: [`
    .toggle-btn {
      background: transparent;
      border: 1px solid var(--border-color);
      color: var(--text-primary);
      padding: 10px 18px;
      border-radius: 0px !important;
      cursor: pointer;
      font-weight: 700;
      font-size: 12px;
      letter-spacing: 0.8px;
      font-family: inherit;
      text-transform: uppercase;
      transition: all 0.2s ease;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      width: fit-content;
    }

    .toggle-btn:hover {
      background-color: rgba(255, 90, 0, 0.04);
      border-color: #FF5A00;
      color: #FF5A00;
    }

    .toggle-btn:focus {
      outline: none;
      border-color: #FF5A00;
    }

    .btn-content {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .icon {
      font-size: 14px;
      line-height: 1;
    }

    .label {
      line-height: 1;
    }
  `]
})
export class ThemeToggleComponent {
  public readonly themeService = inject(ThemeService);

  cambiarTema() {
    this.themeService.toggleTheme();
  }
}