import { Component, computed, inject } from '@angular/core';

import { LanguageService } from '../language';

/** Switch between French, on the left, and English, on the right. */
@Component({
  selector: 'app-language-toggle',
  templateUrl: './language-toggle.html',
  styleUrl: './language-toggle.css',
})
export class LanguageToggle {
  private readonly language = inject(LanguageService);

  protected readonly texts = this.language.texts;

  protected readonly isEnglish = computed(() => this.language.current() === 'en');

  /** Switches to the other language. */
  toggle(): void {
    this.language.toggle();
  }
}
