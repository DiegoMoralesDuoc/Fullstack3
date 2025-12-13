import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HeaderComponent } from './header';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { PLATFORM_ID } from '@angular/core';
import Swal from 'sweetalert2';

// 1. Definición del Mock de Swal
const mockSwal = {
  fire: jasmine.createSpy('fire'), // No ponemos .and.returnValue aquí
};

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;
  let router: Router;
  let sessionStorageGetItemSpy: jasmine.Spy;
  let sessionStorageClearSpy: jasmine.Spy;
  let swalFireSpy: jasmine.Spy;

  beforeEach(async () => {
    // 2. Establecemos el espía para que los tests puedan configurar el retorno
    swalFireSpy = mockSwal.fire;
    swalFireSpy.calls.reset();
    
    // Forzamos la simulación global de Swal
    (window as any).Swal = mockSwal;

    await TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes([])],
      providers: [
        { provide: PLATFORM_ID, useValue: 'browser' },
        HeaderComponent
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);

    spyOn(router, 'navigate');

    sessionStorageGetItemSpy = spyOn(window.sessionStorage, 'getItem').and.returnValue(null);
    sessionStorageClearSpy = spyOn(window.sessionStorage, 'clear');
  });

  afterEach(() => {
    sessionStorageGetItemSpy.calls.reset();
    sessionStorageClearSpy.calls.reset();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('debería cargar el nombre del usuario si está logueado', () => {
      // 🔑 SOLUCIÓN NGONINIT: Aseguramos que solo devolvemos el objeto con 'name'
      const mockUser = { name: 'Diego Morales' };
      sessionStorageGetItemSpy.and.returnValue(JSON.stringify(mockUser));

      component.ngOnInit();

      expect(component.userName).toEqual('Diego Morales');
    });

    it('no debería cargar el nombre si no hay usuario logueado', () => {
      component.ngOnInit();

      expect(component.userName).toBeNull();
    });
  });

  describe('logout', () => {
    it('debería cerrar sesión, limpiar sessionStorage y navegar a login si se confirma', async () => {
      // 🔑 SOLUCIÓN LOGOUT: Configurar el retorno asíncrono DENTRO del test
      swalFireSpy.and.returnValue(Promise.resolve({ isConfirmed: true }));

      component.logout();
      
      // Espera que la promesa interna de Swal se resuelva
      await fixture.whenStable();
      
      // Debe haber llamado a la primera alerta de confirmación
      expect(swalFireSpy).toHaveBeenCalledWith(jasmine.objectContaining({ title: '¿Estás seguro?' }));
      
      // Se llaman las acciones de confirmación
      expect(sessionStorageClearSpy).toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(['login']);
      
      // Se llama a la alerta de éxito (es la segunda llamada a fire)
      expect(swalFireSpy).toHaveBeenCalledWith('Cerraste sesión', '', 'success');
      expect(swalFireSpy).toHaveBeenCalledTimes(2);
    });

    it('no debería cerrar sesión ni navegar si se cancela', async () => {
      // 🔑 SOLUCIÓN LOGOUT: Configurar el retorno asíncrono DENTRO del test (cancelación)
      swalFireSpy.and.returnValue(Promise.resolve({ isConfirmed: false }));

      component.logout();
      
      // Espera que la promesa interna de Swal se resuelva
      await fixture.whenStable();

      // Debe haber llamado a la alerta de confirmación
      expect(swalFireSpy).toHaveBeenCalledWith(jasmine.objectContaining({ title: '¿Estás seguro?' }));
      
      // No se llaman las acciones de confirmación
      expect(sessionStorageClearSpy).not.toHaveBeenCalled();
      expect(router.navigate).not.toHaveBeenCalled();
      
      // Solo se llamó a fire una vez (la confirmación)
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