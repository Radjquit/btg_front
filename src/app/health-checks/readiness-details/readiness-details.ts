import { httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { LanguageService } from '../../language/language';
import { PingButton } from '../ping-button/ping-button';
import { toPingResult } from '../ping-result';
import { PingResultView } from '../ping-result-view/ping-result-view';

/** Pings GET /api/actuator/health/readiness-details with HTTP Basic (user "user"). */
@Component({
  selector: 'app-readiness-details',
  imports: [PingButton, PingResultView],
  templateUrl: './readiness-details.html',
  styleUrl: '../health-checks.css',
})
export class ReadinessDetails {
  protected readonly texts = inject(LanguageService).texts;

  /** Password typed by the developer. */
  readonly password = signal('');

  /** Password at the moment of the last ping. A new object on each ping sends a new request. */
  private readonly submitted = signal<{ password: string } | undefined>(undefined);

  /** Response of the last ping. Idle until the first one. */
  readonly response = httpResource.text(() => {
    const submitted = this.submitted();
    return submitted
      ? {
          url: '/api/actuator/health/readiness-details',
          headers: {
            Authorization: `Basic ${btoa(`user:${submitted.password}`)}`,
            // Without it, Spring Security makes the browser open its own login window on a 401.
            'X-Requested-With': 'XMLHttpRequest',
          },
        }
      : undefined;
  });

  /** What the template displays. */
  readonly result = computed(() => toPingResult(this.response));

  /** True when the backend refused the password of the last ping. */
  protected readonly passwordRejected = computed(() => this.result()?.status === 401);

  /** Sends a new request with the password typed at that moment. */
  ping(): void {
    this.submitted.set({ password: this.password() });
  }
}
