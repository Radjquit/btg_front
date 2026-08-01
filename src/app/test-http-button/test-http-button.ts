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
  readonly password = signal('');

    // Snapshot of credentials at the moment "Send request" was clicked
  private readonly submittedAuthHeader = signal<string | undefined>(undefined);

  readonly responseResource = httpResource.text(() => {
    const authHeader = this.submittedAuthHeader();
    return authHeader
      ? {
          url: this.apiUrl,
          headers: { Authorization: authHeader }
        }
      : undefined;
  });

  onPasswordInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.password.set(target.value);
  }

  onSendRequest(): void {
    const header = `Basic ${btoa(`${this.username}:${this.password()}`)}`;
    this.submittedAuthHeader.set(header);
    this.responseResource.reload();
  }
}
