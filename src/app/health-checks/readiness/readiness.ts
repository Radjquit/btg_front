import { httpResource } from '@angular/common/http';
import { Component, computed, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { toPingResult } from '../ping-result';

/** Pings GET /api/actuator/health/readiness. */
@Component({
  selector: 'app-readiness',
  imports: [TranslatePipe],
  templateUrl: './readiness.html',
  styleUrl: '../health-checks.css',
})
export class Readiness {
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
