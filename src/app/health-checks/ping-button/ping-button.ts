import { Component, inject, input, output } from '@angular/core';
import { LanguageService } from '../../language/language';

/** Button of a health check. Disabled while a ping is loading. */
@Component({
  selector: 'app-ping-button',
  templateUrl: './ping-button.html',
})
export class PingButton {
  protected readonly texts = inject(LanguageService).texts;

  /** True while waiting for the response of the last ping. */
  readonly loading = input.required<boolean>();

  /** Asks the health check to send a new request. */
  readonly ping = output<void>();
}
