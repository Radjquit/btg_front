import { Component, effect, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ColorModeToggle } from './color-mode/color-mode-toggle/color-mode-toggle';
import { Health } from './health-checks/health/health';
import { Liveness } from './health-checks/liveness/liveness';
import { ReadinessDetails } from './health-checks/readiness-details/readiness-details';
import { Readiness } from './health-checks/readiness/readiness';
import { LanguageService } from './language/language';
import { LanguageToggle } from './language/language-toggle/language-toggle';

@Component({
  selector: 'app-root',
  imports: [ColorModeToggle, Health, LanguageToggle, Liveness, Readiness, ReadinessDetails],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly texts = inject(LanguageService).texts;

  constructor() {
    const title = inject(Title);
    effect(() => title.setTitle(this.texts().page.title));
  }
}
