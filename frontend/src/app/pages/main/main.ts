import { Component, signal } from '@angular/core';
import { SidebarLeft } from '../../components/sidebar-left/sidebar-left';
import { SidebarRight } from '../../components/sidebar-right/sidebar-right';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-main',
  standalone: true,
  imports: [
    SidebarLeft,
    SidebarRight,
    RouterOutlet
  ],
  templateUrl: './main.html',
  styleUrl: './main.css'
})
export class Main {
  menuAbierto = signal(false);

  toggleMenu() {
    this.menuAbierto.set(!this.menuAbierto());
  }

  cerrarSiEsLink(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (target.closest('.nav-item')) {
      this.menuAbierto.set(false);
    }
  }
}