import { Component, signal, computed } from '@angular/core';
import { httpResource } from '@angular/common/http';

@Component({
  selector: 'app-test-http-button',
  imports: [],
  templateUrl: './test-http-button.html',
  styleUrl: './test-http-button.css',
})

export class TestHttpButton {
  private readonly apiUrl = 'http://localhost:8080/public/healthcheck'; // <-- put your URL here
  private readonly username = 'user';
  private readonly password = '0c4b4960-b9ba-42d9-99a7-c156efe1f281';

  private readonly basicAuthHeader = computed(
    () => `Basic ${btoa(`${this.username}:${this.password}`)}`
  );

  private readonly hasStarted = signal(false);

  readonly responseResource = httpResource.text(() =>
    this.hasStarted()
      ? {
          url: this.apiUrl,
          headers: {
            Authorization: this.basicAuthHeader()
          }
        }
      : undefined
  );

  onSendRequest(): void {
    if (this.hasStarted()) {
      this.responseResource.reload();
    } else {
      this.hasStarted.set(true);
    }
  }
}
