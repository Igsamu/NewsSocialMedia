import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidebarLeft } from '../../components/sidebar-left/sidebar-left';
import { SidebarRight } from '../../components/sidebar-right/sidebar-right';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-main',
  standalone: true,
  imports: [
    CommonModule, 
    SidebarLeft,
    SidebarRight,
    RouterOutlet
  ],
  templateUrl: './main.html',
  styleUrl: './main.css'
})
export class Main {

}