import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Login } from './login';
import { Router } from '@angular/router';
import { UsuarioService } from '../../services/usuarios.service';
import { of } from 'rxjs';
import Swal from 'sweetalert2';
import { PLATFORM_ID } from '@angular/core';
import { Usuario } from '../../models/usuario';

const mockStorage = {
  data: {} as Record<string, string | null>,
  getItem: (key: string) => mockStorage.data[key] || null,
  setItem: (key: string, value: string) => { mockStorage.data[key] = value; },
  removeItem: (key: string) => { delete mockStorage.data[key]; },
  clear: () => { mockStorage.data = {}; },
};

let localStorageGetItemSpy: jasmine.Spy;
let sessionStorageGetItemSpy: jasmine.Spy;

describe('Login Component', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let routerSpy: jasmine.SpyObj<Router>;
  let usuarioServiceSpy: jasmine.SpyObj<UsuarioService>;

  beforeAll(() => {
    // CREAR LOS SPIES SÓLO UNA VEZ (antes de todas las pruebas)
    localStorageGetItemSpy = spyOn(mockStorage, 'getItem').and.callThrough();
    // Como mockStorage es compartido, el spy en sessionStorage apuntará al mismo método (getItem)
    // No es necesario un segundo spy para 'getItem' si el mock es el mismo objeto.
    // Usaremos un alias para mantener la estructura de tu código si es que tu código original
    // llamaba a sessionStorage.getItem. Si no, usaremos el mismo.
    sessionStorageGetItemSpy = localStorageGetItemSpy; 

    Object.defineProperty(window, 'localStorage', { value: mockStorage, writable: true });
    Object.defineProperty(window, 'sessionStorage', { value: mockStorage, writable: true });
  });


  beforeEach(async () => {
    // LIMPIAR Y RESETEAR EN CADA PRUEBA
    mockStorage.clear();
    localStorageGetItemSpy.calls.reset();

    routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    usuarioServiceSpy = jasmine.createSpyObj('UsuarioService', ['login']);

    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        { provide: Router, useValue: routerSpy },
        { provide: UsuarioService, useValue: usuarioServiceSpy },
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('debería crearse', () => {
    expect(component).toBeTruthy();
  });

  it('debería cargar email desde localStorage si remember es true', () => {
    localStorage.setItem('savedEmail', 'test@test.com');
    localStorage.setItem('remember', 'true');

    component.ngOnInit();

    expect(component.email).toBe('test@test.com');
    expect(component.remember).toBeTrue();
  });

  it('debería iniciar sesión correctamente', fakeAsync(() => {
    const usuarioMock: Usuario = {
      correo: 'test@test.com',
      password: '1234',
      nombre: 'Test',
      apellidos: 'User',
      rol: 'USER'
    };

    usuarioServiceSpy.login.and.returnValue(of(usuarioMock));
    spyOn(Swal, 'fire').and.returnValue(Promise.resolve<any>({}));

    component.email = 'test@test.com';
    component.password = '1234';
    component.remember = true;

    component.login();

    tick();

    expect(sessionStorage.getItem('isLoggedIn')).toBe('true');
    expect(localStorage.getItem('savedEmail')).toBe('test@test.com');
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/dashboard']);
  }));

  it('debería mostrar error si las credenciales son incorrectas', fakeAsync(() => {
    usuarioServiceSpy.login.and.returnValue(of(null));
    spyOn(Swal, 'fire');

    component.email = 'x@x.com';
    component.password = 'wrong';

    component.login();

    tick();

    expect(Swal.fire).toHaveBeenCalledWith(jasmine.objectContaining({
      icon: 'error',
      title: 'Credenciales incorrectas'
    }));
  }));

  it('debería limpiar localStorage si remember es false', fakeAsync(() => {
    const usuarioMock: Usuario = {
      correo: 'a@a.com',
      password: '123',
      nombre: 'A',
      apellidos: 'B',
      rol: 'USER'
    };

    localStorage.setItem('savedEmail', 'email_a_borrar@test.com');
    localStorage.setItem('remember', 'true');

    usuarioServiceSpy.login.and.returnValue(of(usuarioMock));
    spyOn(Swal, 'fire').and.returnValue(Promise.resolve<any>({}));

    component.email = 'a@a.com';
    component.password = '123';
    component.remember = false;

    component.login();

    tick();

    expect(localStorage.getItem('savedEmail')).toBeNull();
    expect(localStorage.getItem('remember')).toBeNull();
  }));

  it('debería navegar a recuperar contraseña', () => {
    component.goToRecuperarPass();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/recuperarpass']);
  });
});