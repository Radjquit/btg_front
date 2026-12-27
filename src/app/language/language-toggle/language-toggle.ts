import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { LanguageService } from '../language';

/** Button that switches between French and English. Shows the language it switches to. */
@Component({
  selector: 'app-language-toggle',
  imports: [TranslatePipe],
  templateUrl: './language-toggle.html',
  styleUrl: './language-toggle.css',
})
export class LanguageToggle {
  protected readonly language = inject(LanguageService);

  /** Switches to the other language. */
  toggle(): void {
    this.language.toggle();
  }
}
