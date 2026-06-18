import { Component } from '@angular/core';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-legal-terms',
  imports: [RouterModule, ThemeToggleComponent],
  templateUrl: './legal-terms.html',
  styleUrl: './legal-terms.css',
})
export class LegalTerms {

}
