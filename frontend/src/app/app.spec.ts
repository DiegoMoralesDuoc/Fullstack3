import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { Router, NavigationEnd } from '@angular/router';
import { of, Subject } from 'rxjs';
import { PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

describe('App', () => {
  let routerEvents: Subject<any>;
  let mockRouter: any;
  let app: App;

  beforeEach(() => {
    routerEvents = new Subject();
    mockRouter = {
      events: routerEvents.asObservable()
    };

    TestBed.configureTestingModule({
      providers: [
        App,
        { provide: Router, useValue: mockRouter },
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    });

    app = TestBed.inject(App);
  });

  it('should create the app', () => {
    expect(app).toBeTruthy();
  });

  it('should read sidebarVisible from localStorage when in browser', () => {
    spyOn(localStorage, 'getItem').and.returnValue('false');
    const appBrowser = new App(mockRouter, 'browser' as any);
    expect(appBrowser.sidebarVisible).toBe(false);
  });

  it('should set showMainLayout false for login route', () => {
    routerEvents.next(new NavigationEnd(1, '/login', '/login'));
    expect(app.showMainLayout).toBeFalse();
  });

  it('should toggle sidebar and update localStorage', () => {
    spyOn(localStorage, 'setItem');
    const sidebarMock = document.createElement('app-sidebar');
    document.body.appendChild(sidebarMock);

    app.sidebarVisible = false;
    app.toggleSidebar();
    expect(app.sidebarVisible).toBeTrue();
    expect(localStorage.setItem).toHaveBeenCalledWith('sidebarVisible', 'true');
    expect(sidebarMock.classList.contains('show')).toBeTrue();

    app.toggleSidebar();
    expect(app.sidebarVisible).toBeFalse();
    expect(sidebarMock.classList.contains('show')).toBeFalse();

    document.body.removeChild(sidebarMock);
  });
});
