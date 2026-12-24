import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  it('should show the four health checks', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const titles = [...element.querySelectorAll('h2')].map((title) => title.textContent);
    expect(titles).toEqual(['Health', 'Liveness', 'Readiness', 'Readiness details']);
  });
});
