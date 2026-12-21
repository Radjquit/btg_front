import { Component, signal } from '@angular/core';
import { TestHttpButton } from './test-http-button/test-http-button';

@Component({
  selector: 'app-root',
  imports: [TestHttpButton],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('front_BTG');
}
