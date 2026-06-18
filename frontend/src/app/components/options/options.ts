import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SettingsService } from '../../utils/services/settings.service';

@Component({
  selector: 'app-options',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './options.html',
  styleUrl: './options.css'
})
export class Options {
  public readonly settingsService = inject(SettingsService);

  toggleAutoUpdate(event: Event) {
    const checkbox = event.target as HTMLInputElement;
    this.settingsService.autoUpdate.set(checkbox.checked);
  }
}