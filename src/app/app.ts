import { Component, signal } from '@angular/core';
import { Health } from './health-checks/health/health';
import { Liveness } from './health-checks/liveness/liveness';
import { ReadinessDetails } from './health-checks/readiness-details/readiness-details';
import { Readiness } from './health-checks/readiness/readiness';
import { LanguageToggle } from './language/language-toggle/language-toggle';

@Component({
  selector: 'app-root',
  imports: [Health, LanguageToggle, Liveness, Readiness, ReadinessDetails],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('front_BTG');
}
