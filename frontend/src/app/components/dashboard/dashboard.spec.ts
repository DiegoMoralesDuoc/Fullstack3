import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { PLATFORM_ID } from '@angular/core';
import { Dashboard } from './dashboard';

type SmallBoxMap = Record<string, number>;

const mockUser = { id: 1, name: 'test' };

const mockLocalStorageData = {
  usuarios: [{ id: 1 }],
  tickets: [{ id: 1 }],
  laboratorios: [{ id: 1 }],
  analisis: [{ id: 1 }]
};

const setupStorageSpies = (sessionData: any, localData: Record<string, any> | null) => {
  const sessionGetItemSpy = spyOn(sessionStorage, 'getItem').and.callFake((key: string) => {
    if (key === 'currentUser') {
      return sessionData ? JSON.stringify(sessionData) : null;
    }
    return null;
  });

  const localGetItemSpy = spyOn(localStorage, 'getItem').and.callFake((key: string) => {
    if (localData && localData[key]) {
      return JSON.stringify(localData[key]);
    }
    return null;
  });

  return { sessionGetItemSpy, localGetItemSpy };
};


describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    routerSpy = jasmine.createSpyObj('Router', ['navigate'], {});

    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        { provide: Router, useValue: routerSpy },
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
  });

  afterEach(() => {
      Object.defineProperty(routerSpy, 'url', { value: undefined, configurable: true });
      
      const alertSpy = (<any>window).alert;
      if (jasmine.isSpy(alertSpy)) {
          alertSpy.calls.reset();
      }

      const sessionGetItem = (<any>sessionStorage).getItem;
      const localGetItem = (<any>localStorage).getItem;

      if (jasmine.isSpy(sessionGetItem)) {
        sessionGetItem.calls.reset();
      }
      if (jasmine.isSpy(localGetItem)) {
        localGetItem.calls.reset();
      }
    });


  it('should create the dashboard component', () => {
    expect(component).toBeTruthy();
  });


  it('should navigate to login if no current user and route is not /login', () => {
    setupStorageSpies(null, null);
    
    Object.defineProperty(routerSpy, 'url', { get: () => '/dashboard', configurable: true });
    spyOn(window, 'alert');

    component.ngOnInit();

    expect(window.alert).toHaveBeenCalledWith('Debes iniciar sesión para acceder a esta página.');
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('should NOT navigate to login if route is /login even when no user', () => {
    setupStorageSpies(null, null);
    
    Object.defineProperty(routerSpy, 'url', { get: () => '/login', configurable: true });
    spyOn(window, 'alert');

    component.ngOnInit();

    expect(window.alert).not.toHaveBeenCalled();
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });


  it('should initialize smallBoxes with 4 items when user exists and localStorage has data', () => {
    setupStorageSpies(mockUser, mockLocalStorageData);

    component.ngOnInit();

    expect(component.smallBoxes.length).toBe(4);
    expect(component.smallBoxes.map(b => b.number)).toEqual([1, 1, 1, 1]);
  });
  
  it('should handle empty localStorage gracefully', () => {
    spyOn(window, 'alert');

    component.ngOnInit();

    expect(component.smallBoxes.length).toBe(4);
    component.smallBoxes.forEach(box => expect(box.number).toBe(0));
    
    expect(window.alert).not.toHaveBeenCalled();
  });

  it('should handle partially filled localStorage', () => {
    const partialData = {
      usuarios: [{ id: 1 }],
    };
    setupStorageSpies(mockUser, partialData);

    component.ngOnInit();

    const boxes = component.smallBoxes;
    expect(boxes.length).toBe(4);
    
    const map: SmallBoxMap = boxes.reduce(
        (acc, b) => {
            return { ...acc, [b.text]: b.number } as SmallBoxMap; 
        }, 
        {} as SmallBoxMap
    );

    expect(map['Usuarios Registrados']).toBe(1);
    expect(map['Tickets Levantados']).toBe(0);
    expect(map['Laboratorios']).toBe(0);
    expect(map['Analisis']).toBe(0);
  });


  it('should not run ngOnInit logic when platform is not browser', async () => {
    const sessionSpy = spyOn(sessionStorage, 'getItem');
    const localSpy = spyOn(localStorage, 'getItem');
    const alertSpy = spyOn(window, 'alert'); 

    await TestBed.resetTestingModule().configureTestingModule({
      imports: [Dashboard],
      providers: [
        { provide: Router, useValue: routerSpy },
        { provide: PLATFORM_ID, useValue: 'server' }
      ]
    }).compileComponents();

    const fixtureServer = TestBed.createComponent(Dashboard);
    const componentServer = fixtureServer.componentInstance;
    
    componentServer.ngOnInit();

    expect(componentServer.smallBoxes.length).toBe(0);
    expect(sessionSpy).not.toHaveBeenCalled(); 
    expect(localSpy).not.toHaveBeenCalled(); 
    expect(alertSpy).not.toHaveBeenCalled();
  });
});