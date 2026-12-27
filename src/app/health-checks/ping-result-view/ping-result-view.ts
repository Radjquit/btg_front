import { Component, inject, input } from '@angular/core';
import { LanguageService } from '../../language/language';
import { PingResult } from '../ping-result';

/**
 * Result of a ping. Stays in the page, empty, when there is none: screen readers only announce what
 * changes inside an element that already has `role="status"`.
 */
@Component({
  selector: 'app-ping-result-view',
  host: { role: 'status' },
  templateUrl: './ping-result-view.html',
  styleUrl: './ping-result-view.css',
})
export class PingResultView {
  protected readonly texts = inject(LanguageService).texts;

  /** Result to display. Undefined before the first ping and while loading. */
  readonly result = input.required<PingResult | undefined>();
}
