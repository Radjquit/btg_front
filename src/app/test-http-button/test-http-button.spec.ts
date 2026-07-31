import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TestHttpButton } from './test-http-button';

describe('TestHttpButton', () => {
  let component: TestHttpButton;
  let fixture: ComponentFixture<TestHttpButton>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHttpButton],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHttpButton);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
