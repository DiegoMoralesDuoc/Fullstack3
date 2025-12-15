import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { Router, NavigationEnd } from '@angular/router';
import { of, Subject } from 'rxjs';
import { PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

const mockLocalStorage = {
    data: {} as Record<string, string | null>,
    getItem: (key: string) => mockLocalStorage.data[key] || null,
    setItem: (key: string, value: string) => { mockLocalStorage.data[key] = value; },
    clear: () => { mockLocalStorage.data = {}; },
};

let localStorageGetItemSpy: jasmine.Spy;
let localStorageSetItemSpy: jasmine.Spy;

describe('App', () => {
  let routerEvents: Subject<any>;
  let mockRouter: any;
  let app: App;

  beforeEach(() => {
    localStorageGetItemSpy = spyOn(mockLocalStorage, 'getItem');
    localStorageSetItemSpy = spyOn(mockLocalStorage, 'setItem');

    Object.defineProperty(window, 'localStorage', {
        value: mockLocalStorage,
        writable: true,
    });

    mockLocalStorage.data = {};
    localStorageGetItemSpy.calls.reset();
    localStorageSetItemSpy.calls.reset();
    
    // Valor por defecto para evitar JSON.parse('') o JSON.parse(undefined) en el constructor
    localStorageGetItemSpy.and.returnValue(null); 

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
    localStorageGetItemSpy.and.returnValue('false'); 

    const appBrowser = new App(mockRouter, 'browser' as any); 
    
    expect(appBrowser.sidebarVisible).toBe(false);
    expect(localStorageGetItemSpy).toHaveBeenCalledWith('sidebarVisible');
});

  it('should set showMainLayout false for login route', () => {
    routerEvents.next(new NavigationEnd(1, '/login', '/login'));
    expect(app.showMainLayout).toBeFalse();
  });

  it('should toggle sidebar and update localStorage', () => {
    
    const sidebarMock = document.createElement('app-sidebar');
    document.body.appendChild(sidebarMock);

    app.sidebarVisible = false;
    app.toggleSidebar();
    
    expect(app.sidebarVisible).toBeTrue();
    expect(localStorageSetItemSpy).toHaveBeenCalledWith('sidebarVisible', 'true');
    expect(sidebarMock.classList.contains('show')).toBeTrue();

    app.toggleSidebar();
    expect(app.sidebarVisible).toBeFalse();
    expect(localStorageSetItemSpy).toHaveBeenCalledWith('sidebarVisible', 'false');
    expect(sidebarMock.classList.contains('show')).toBeFalse();

    document.body.removeChild(sidebarMock);
  });
});