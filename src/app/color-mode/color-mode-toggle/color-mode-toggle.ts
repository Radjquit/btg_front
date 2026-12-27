import { Component, inject } from '@angular/core';

import { LanguageService } from '../../language/language';
import { COLOR_MODES, ColorMode, ColorModeService } from '../color-mode';

/** Buttons of the color modes, side by side. Shows the current one. */
@Component({
  selector: 'app-color-mode-toggle',
  templateUrl: './color-mode-toggle.html',
  styleUrl: './color-mode-toggle.css',
})
export class ColorModeToggle {
  private readonly colorMode = inject(ColorModeService);

  protected readonly texts = inject(LanguageService).texts;
  protected readonly modes = COLOR_MODES;
  protected readonly current = this.colorMode.current;

  /** Displays and saves the mode chosen by the visitor. */
  protected choose(mode: ColorMode): void {
    this.colorMode.choose(mode);
  }
}
