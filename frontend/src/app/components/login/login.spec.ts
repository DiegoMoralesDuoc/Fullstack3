import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Login } from './login';
import { Router } from '@angular/router';
import { UsuarioService } from '../../services/usuarios.service';
import { of } from 'rxjs';
import Swal from 'sweetalert2';
import { PLATFORM_ID } from '@angular/core';
import { Usuario } from '../../models/usuario';
import { fakeAsync, tick } from '@angular/core/testing';

describe('Login Component', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let routerSpy: jasmine.SpyObj<Router>;
  let usuarioServiceSpy: jasmine.SpyObj<UsuarioService>;

  beforeEach(async () => {
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    usuarioServiceSpy = jasmine.createSpyObj('UsuarioService', ['getUsuarios']);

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

    usuarioServiceSpy.getUsuarios.and.returnValue(of([usuarioMock]));
    spyOn(Swal, 'fire').and.returnValue(Promise.resolve<any>({}));

    component.email = 'test@test.com';
    component.password = '1234';
    component.remember = true;

    component.login();

    tick(); // Ejecutar el async code

    expect(sessionStorage.getItem('isLoggedIn')).toBe('true');
    expect(localStorage.getItem('savedEmail')).toBe('test@test.com');
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/dashboard']);
  }));

  it('debería mostrar error si las credenciales son incorrectas', fakeAsync(() => {
    usuarioServiceSpy.getUsuarios.and.returnValue(of([]));
    spyOn(Swal, 'fire');

    component.email = 'x@x.com';
    component.password = 'wrong';

    component.login();

    tick(); // Ejecutar el async code

    expect(Swal.fire).toHaveBeenCalled();
  }));

  it('debería limpiar localStorage si remember es false', fakeAsync(() => {
    const usuarioMock: Usuario = {
      correo: 'a@a.com',
      password: '123',
      nombre: 'A',
      apellidos: 'B',
      rol: 'USER'
    };

    usuarioServiceSpy.getUsuarios.and.returnValue(of([usuarioMock]));
    spyOn(Swal, 'fire').and.returnValue(Promise.resolve<any>({}));

    component.email = 'a@a.com';
    component.password = '123';
    component.remember = false;

    component.login();

    tick(); // Ejecutar el async code

    expect(localStorage.getItem('savedEmail')).toBeNull();
    expect(localStorage.getItem('remember')).toBeNull();
  }));

  it('debería navegar a recuperar contraseña', () => {
    component.goToRecuperarPass();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/recuperarpass']);
  });
});
