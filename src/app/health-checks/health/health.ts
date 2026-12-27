import { httpResource } from '@angular/common/http';
import { Component, computed, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { toPingResult } from '../ping-result';

/** Pings GET /api/actuator/health. */
@Component({
  selector: 'app-health',
  imports: [TranslatePipe],
  templateUrl: './health.html',
  styleUrl: '../health-checks.css',
})
export class Health {
  /** Number of pings. Each change sends a new request. */
  private readonly pings = signal(0);

  /** Response of the last ping. Idle until the first one. */
  readonly response = httpResource.text(() =>
    this.pings() > 0 ? { url: '/api/actuator/health' } : undefined,
  );

  /** What the template displays. */
  readonly result = computed(() => toPingResult(this.response));

  /** Sends a new request. */
  ping(): void {
    this.pings.update((count) => count + 1);
  }
}
