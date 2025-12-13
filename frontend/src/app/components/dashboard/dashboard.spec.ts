import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Dashboard } from './dashboard';
import { Router } from '@angular/router';
import { PLATFORM_ID } from '@angular/core';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    routerSpy = jasmine.createSpyObj('Router', ['navigate'], { url: '/dashboard' });

    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        { provide: Router, useValue: routerSpy },
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;

    // Mock sessionStorage
    spyOn(sessionStorage, 'getItem').and.callFake((key: string) => {
      if (key === 'currentUser') return JSON.stringify({ id: 1, name: 'test' });
      return null;
    });

    // Mock localStorage
    spyOn(localStorage, 'getItem').and.callFake((key: string) => {
      switch (key) {
        case 'usuarios': return JSON.stringify([{ id: 1 }]);
        case 'tickets': return JSON.stringify([{ id: 1 }]);
        case 'laboratorios': return JSON.stringify([{ id: 1 }]);
        case 'analisis': return JSON.stringify([{ id: 1 }]);
        default: return null;
      }
    });
  });

  it('should create the dashboard component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize smallBoxes with 4 items', () => {
    component.ngOnInit();
    expect(component.smallBoxes.length).toBe(4);
    expect(component.smallBoxes[0].text).toBe('Usuarios Registrados');
    expect(component.smallBoxes[1].text).toBe('Tickets Levantados');
    expect(component.smallBoxes[2].text).toBe('Laboratorios');
    expect(component.smallBoxes[3].text).toBe('Analisis');
  });

  it('should navigate to login if no current user', () => {
    (sessionStorage.getItem as jasmine.Spy).and.returnValue(null);
    spyOn(window, 'alert');
    component.ngOnInit();
    expect(window.alert).toHaveBeenCalledWith('Debes iniciar sesión para acceder a esta página.');
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login']);
  });
});
