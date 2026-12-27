import { Component, computed, inject, input, output } from '@angular/core';
import { LanguageService } from '../../language/language';

/**
 * Button of a health check, named after its own text and the title of the health check. Ignores
 * clicks while a ping is loading, but stays focusable: `disabled` would lose the keyboard focus.
 */
@Component({
  selector: 'app-ping-button',
  templateUrl: './ping-button.html',
})
export class PingButton {
  protected readonly texts = inject(LanguageService).texts;

  /** Id of the title of the health check. */
  readonly titleId = input.required<string>();

  /** True while waiting for the response of the last ping. */
  readonly loading = input.required<boolean>();

  /** Asks the health check to send a new request. */
  readonly ping = output<void>();

  protected readonly id = computed(() => `${this.titleId()}-ping`);

  protected click(): void {
    if (!this.loading()) {
      this.ping.emit();
    }
  }
}
