import { Component, signal } from '@angular/core';
import { Health } from './health-checks/health/health';
import { Liveness } from './health-checks/liveness/liveness';
import { ReadinessDetails } from './health-checks/readiness-details/readiness-details';
import { Readiness } from './health-checks/readiness/readiness';

@Component({
  selector: 'app-root',
  imports: [Health, Liveness, Readiness, ReadinessDetails],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('front_BTG');
}
