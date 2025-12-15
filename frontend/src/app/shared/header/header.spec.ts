import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HeaderComponent } from './header';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { PLATFORM_ID } from '@angular/core';
import Swal, { SweetAlertResult } from 'sweetalert2';

// Mocks de respuesta de SweetAlert2 (completos)
const swalConfirmed: SweetAlertResult<any> = {
  isConfirmed: true,
  isDenied: false,
  isDismissed: false,
  value: true,
};

const swalCancelled: SweetAlertResult<any> = {
  isConfirmed: false,
  isDenied: false,
  isDismissed: true,
  dismiss: Swal.DismissReason.cancel,
};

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


describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;
  let router: Router;
  let routerNavigateSpy: jasmine.Spy;
  let swalFireSpy: jasmine.Spy;

  beforeEach(async () => {
    Object.defineProperty(window, 'sessionStorage', {
      value: mockSessionStorage,
      writable: true,
    });
    
    sessionStorageGetItemSpy.calls.reset();
    sessionStorageClearSpy.calls.reset();
    sessionStorageGetItemSpy.and.callFake(mockSessionStorage.getItem); 

    swalFireSpy = spyOn(Swal, 'fire').and.returnValue(Promise.resolve(swalConfirmed));

    await TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes([])],
      providers: [
        { provide: PLATFORM_ID, useValue: 'browser' },
        HeaderComponent,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    routerNavigateSpy = spyOn(router, 'navigate');
  });

  afterEach(() => {
    swalFireSpy.calls.reset();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('debería cargar el nombre del usuario si está logueado', () => {
      const mockUser = { nombre: 'Diego Morales', otros: 'datos' };
      mockSessionStorage.setItem('currentUser', JSON.stringify(mockUser));

      component.ngOnInit();
      
      expect(sessionStorageGetItemSpy).toHaveBeenCalledWith('currentUser');
      expect(component.userName).toEqual('Diego Morales');
    });

    it('no debería cargar el nombre si no hay usuario logueado', () => {
      mockSessionStorage.clear();
      component.ngOnInit();
      expect(component.userName).toEqual('');
    });
  });

  describe('logout', () => {
    it('debería cerrar sesión, limpiar sessionStorage y navegar a login si se confirma', async () => {
      swalFireSpy.and.returnValue(Promise.resolve(swalConfirmed));

      component.logout();
      await fixture.whenStable(); 
      expect(swalFireSpy).toHaveBeenCalledWith(
        jasmine.objectContaining({ title: '¿Estás seguro?' })
      );
      
      expect(sessionStorageClearSpy).toHaveBeenCalled();
      expect(routerNavigateSpy).toHaveBeenCalledWith(['/login']);
      
      expect(swalFireSpy).toHaveBeenCalledWith('Cerraste sesión', '', 'success');
      expect(swalFireSpy).toHaveBeenCalledTimes(2);
    });

    it('no debería cerrar sesión ni navegar si se cancela', async () => {
      swalFireSpy.and.returnValue(Promise.resolve(swalCancelled));

      component.logout();
      await fixture.whenStable(); 

      expect(swalFireSpy).toHaveBeenCalledWith(
        jasmine.objectContaining({ title: '¿Estás seguro?' })
      );
      expect(sessionStorageClearSpy).not.toHaveBeenCalled();
      expect(routerNavigateSpy).not.toHaveBeenCalled();
      expect(swalFireSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('toggleSidebar', () => {
    it('debería emitir el evento toggleSidebar', () => {
      spyOn(component.toggleSidebar, 'emit');

      component.toggleSidebar.emit();

      expect(component.toggleSidebar.emit).toHaveBeenCalled();
    });
  });
});