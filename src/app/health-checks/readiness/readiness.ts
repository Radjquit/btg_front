import { httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { LanguageService } from '../../language/language';
import { PingButton } from '../ping-button/ping-button';
import { toPingResult } from '../ping-result';
import { PingResultView } from '../ping-result-view/ping-result-view';

/** Pings GET /api/actuator/health/readiness. */
@Component({
  selector: 'app-readiness',
  imports: [PingButton, PingResultView],
  templateUrl: './readiness.html',
  styleUrl: '../health-checks.css',
})
export class Readiness {
  protected readonly texts = inject(LanguageService).texts;

  /** Number of pings. Each change sends a new request. */
  private readonly pings = signal(0);

  /** Response of the last ping. Idle until the first one. */
  readonly response = httpResource.text(() =>
    this.pings() > 0 ? { url: '/api/actuator/health/readiness' } : undefined,
  );

  /** What the template displays. */
  readonly result = computed(() => toPingResult(this.response));

  /** Sends a new request. */
  ping(): void {
    this.pings.update((count) => count + 1);
  }
}
