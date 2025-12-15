import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Dashboard } from './dashboard';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { PLATFORM_ID } from '@angular/core';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

const mockUser = { id: 1, nombre: 'Test User' };
const mockStats = { usuarios: 10, tickets: 5, laboratorios: 2, analisis: 3 };

const API_STATS_URL = '/dashboard/stats';

const mockSessionStorage = {
  data: {} as Record<string, string | null>,
  getItem: (key: string) => mockSessionStorage.data[key] || null,
  setItem: (key: string, value: string) => {
    mockSessionStorage.data[key] = value;
  },
  clear: () => {
    mockSessionStorage.data = {};
  },
};
const sessionStorageGetItemSpy = spyOn(mockSessionStorage, 'getItem');

describe('Dashboard Component', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;
  let routerSpy: jasmine.SpyObj<Router>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    Object.defineProperty(window, 'sessionStorage', {
      value: mockSessionStorage,
      writable: true,
    });
    mockSessionStorage.data = { currentUser: JSON.stringify(mockUser) };
    sessionStorageGetItemSpy.calls.reset();
    sessionStorageGetItemSpy.and.callFake(mockSessionStorage.getItem);

    routerSpy = jasmine.createSpyObj('Router', ['navigate'], { url: '/dashboard' });

    await TestBed.configureTestingModule({
      imports: [Dashboard, RouterTestingModule, HttpClientTestingModule],
      providers: [
        { provide: PLATFORM_ID, useValue: 'browser' },
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    mockSessionStorage.clear();
    sessionStorageGetItemSpy.calls.reset();
  });

  it('should create and fetch data', () => {
    expect(component).toBeTruthy();
    
    fixture.detectChanges(); 
    
    const req = httpMock.expectOne(req => req.url.endsWith(API_STATS_URL));
    req.flush(mockStats);
    
    expect(component.smallBoxes.length).toBe(4);
  });

  it('should navigate to login if no current user and route is not /login', () => {
    spyOn(window, 'alert');
    mockSessionStorage.data = {};
    sessionStorageGetItemSpy.and.callFake(mockSessionStorage.getItem);

    fixture.detectChanges();

    expect(window.alert).toHaveBeenCalledWith('Debes iniciar sesión para acceder a esta página.');
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login']);
    httpMock.expectNone(req => req.url.endsWith(API_STATS_URL)); 
  });

  it('should NOT navigate to login if route is /login even when no user', () => {
    spyOn(window, 'alert');
    mockSessionStorage.data = {};
    sessionStorageGetItemSpy.and.callFake(mockSessionStorage.getItem);
    
    Object.defineProperty(routerSpy, 'url', { get: () => '/login', configurable: true });

    fixture.detectChanges(); 
    
    expect(window.alert).not.toHaveBeenCalled();
    expect(routerSpy.navigate).not.toHaveBeenCalled();
    
    httpMock.expectNone(req => req.url.endsWith(API_STATS_URL)); 
  });

  it('should load smallBoxes from API', () => {
    fixture.detectChanges(); 

    const req = httpMock.expectOne(req => req.url.endsWith(API_STATS_URL));
    expect(req.request.method).toBe('GET');
    req.flush(mockStats); 

    expect(component.smallBoxes.length).toBe(4);
    expect(component.smallBoxes.map(b => b.number)).toEqual([
      mockStats.usuarios,
      mockStats.tickets,
      mockStats.laboratorios,
      mockStats.analisis
    ]);
  });
  
  it('should handle API error gracefully', () => {
    spyOn(console, 'error');

    fixture.detectChanges();

    const req = httpMock.expectOne(req => req.url.endsWith(API_STATS_URL));
    expect(req.request.method).toBe('GET');
    req.flush(null, { status: 500, statusText: 'Server Error' });

    expect(component.smallBoxes.length).toBe(0);
    expect(console.error).toHaveBeenCalled();
  });


  it('should not run ngOnInit logic when platform is not browser', async () => {
    await TestBed.resetTestingModule()
      .configureTestingModule({
        imports: [Dashboard, HttpClientTestingModule],
        providers: [
          { provide: PLATFORM_ID, useValue: 'server' }, 
          { provide: Router, useValue: routerSpy }
        ]
      }).compileComponents();

    const fixtureServer = TestBed.createComponent(Dashboard);
    const componentServer = fixtureServer.componentInstance;
    
    const sessionStorageGetItemSpyServer = spyOn(sessionStorage, 'getItem');

    fixtureServer.detectChanges();

    expect(componentServer.smallBoxes.length).toBe(0);
    expect(sessionStorageGetItemSpyServer).not.toHaveBeenCalled();
    
    TestBed.inject(HttpTestingController).verify();
  });
});