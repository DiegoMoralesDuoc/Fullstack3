import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SidebarComponent } from './sidebar';
import { PLATFORM_ID } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';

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
const sessionStorageClearSpy = spyOn(mockSessionStorage, 'clear');


describe('SidebarComponent', () => {
  let component: SidebarComponent;
  let fixture: ComponentFixture<SidebarComponent>;

  beforeEach(async () => {
    Object.defineProperty(window, 'sessionStorage', {
      value: mockSessionStorage,
      writable: true,
    });

    sessionStorageGetItemSpy.calls.reset();
    sessionStorageClearSpy.calls.reset();
    sessionStorageGetItemSpy.and.callFake(mockSessionStorage.getItem);

    await TestBed.configureTestingModule({
      imports: [SidebarComponent, RouterTestingModule.withRoutes([])],
      providers: [
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SidebarComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
  });

  it('debería crearse', () => {
    component.ngOnInit();
    expect(component).toBeTruthy();
  });

  it('debería inicializar visible a true por defecto', () => {
    expect(component.visible).toBeTrue();
  });

  describe('ngOnInit - Permisos de Usuario', () => {
    it('debería mostrar la sección de administración si el rol es "admin"', () => {
      const mockUser = { nombre: 'Admin User', rol: 'admin' };
      mockSessionStorage.setItem('currentUser', JSON.stringify(mockUser));

      component.ngOnInit();

      expect(sessionStorageGetItemSpy).toHaveBeenCalledWith('currentUser');
      expect(component.showAdminSection).toBeTrue();
    });

    it('debería mostrar la sección de administración si el rol es "jefatura"', () => {
      const mockUser = { nombre: 'Jefe User', rol: 'jefatura' };
      mockSessionStorage.setItem('currentUser', JSON.stringify(mockUser));

      component.ngOnInit();

      expect(sessionStorageGetItemSpy).toHaveBeenCalledWith('currentUser');
      expect(component.showAdminSection).toBeTrue();
    });

    it('NO debería mostrar la sección de administración si el rol es "usuario"', () => {
      const mockUser = { nombre: 'Standard User', rol: 'usuario' };
      mockSessionStorage.setItem('currentUser', JSON.stringify(mockUser));

      component.ngOnInit();

      expect(component.showAdminSection).toBeFalse();
    });

    it('NO debería mostrar la sección de administración si no hay usuario logueado (null)', () => {
      mockSessionStorage.clear(); 

      component.ngOnInit();

      expect(component.showAdminSection).toBeFalse();
      expect(sessionStorageGetItemSpy).toHaveBeenCalledWith('currentUser');
    });
  });
});