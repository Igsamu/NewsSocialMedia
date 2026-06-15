import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../../utils/services/admin.service';
import { AdminStats } from '../../../utils/models/admin.model';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css'
})
export class AdminDashboard implements OnInit {
  stats = { 
    users: 0,
    rss: { 
      total: 0, 
      activeCount: 0, 
      inactive: [] 
    } as AdminStats 
  };
  
  dbStatus = 'Checking...';
  loadingRss = false;

  constructor(
    private readonly adminService: AdminService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.adminService.getTotalUsers().subscribe({
      next: (res: { total: number }) => {
        this.stats.users = res.total;
        this.dbStatus = 'Online';
        this.cdr.detectChanges();
      },
      error: () => {
        this.dbStatus = 'Offline';
        this.cdr.detectChanges();
      }
    });
  }

  refreshRssStats(): void {
    this.loadingRss = true;
    this.cdr.detectChanges();

    this.adminService.getRssStats().subscribe({
      next: (res: AdminStats) => {
        this.stats.rss = res;
        this.loadingRss = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al comprobar las RSS:', err);
        this.loadingRss = false;
        this.cdr.detectChanges();
      }
    });
  }
}