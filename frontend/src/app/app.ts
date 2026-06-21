import { Component, signal } from '@angular/core';
import { RouterModule, RouterOutlet } from '@angular/router';
import { ConfirmDialog } from './components/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterModule, ConfirmDialog],
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('frontend');
}