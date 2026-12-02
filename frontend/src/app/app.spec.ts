import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should show the default resource', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Users');
  });

  it('renders rows returned by the API', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const request = TestBed.inject(HttpTestingController).expectOne('http://localhost:3001/users');
    request.flush([{ id: 1, name: 'Ada', email: 'ada@example.com' }]);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.record-id')?.textContent).toContain('#1');
    expect(compiled.textContent).toContain('ada@example.com');
  });
});
