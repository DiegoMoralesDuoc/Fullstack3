import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Register } from './register';
import { Router } from '@angular/router';
import { JsonService } from '../../services/json.service';
import { UsuarioService } from '../../services/usuarios.service';
import { of, throwError } from 'rxjs';
import { Usuario } from '../../models/usuario';

const mockRoles = ['admin', 'jefatura', 'usuario'];

describe('Register Component', () => {
  let component: Register;
  let fixture: ComponentFixture<Register>;
  let routerSpy: jasmine.SpyObj<Router>;
  let jsonServiceSpy: jasmine.SpyObj<JsonService>;
  let usuarioServiceSpy: jasmine.SpyObj<UsuarioService>;

  beforeEach(async () => {
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    jsonServiceSpy = jasmine.createSpyObj('JsonService', ['getRol']);
    usuarioServiceSpy = jasmine.createSpyObj('UsuarioService', ['createUsuario']);
    
    jsonServiceSpy.getRol.and.returnValue(of(mockRoles));

    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [
        { provide: Router, useValue: routerSpy },
        { provide: JsonService, useValue: jsonServiceSpy },
        { provide: UsuarioService, useValue: usuarioServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    sessionStorage.clear();
    component.alerta = null;
  });

  it('debería crearse', () => {
    sessionStorage.setItem('currentUser', JSON.stringify({ rol: 'admin' }));
    component.ngOnInit();
    expect(component).toBeTruthy();
  });

  it('debería redirigir si el usuario no tiene permisos', () => {
    sessionStorage.setItem('currentUser', JSON.stringify({ rol: 'usuario' }));
    const alertSpy = spyOn(window, 'alert');

    component.ngOnInit();

    expect(alertSpy).toHaveBeenCalledWith('No tienes permiso para registrar usuarios');
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/dashboard']);
    expect(jsonServiceSpy.getRol).not.toHaveBeenCalled();
  });
  
  it('debería redirigir si no hay usuario logueado', () => {
    sessionStorage.clear();
    const alertSpy = spyOn(window, 'alert');

    component.ngOnInit();

    expect(alertSpy).toHaveBeenCalledWith('No tienes permiso para registrar usuarios');
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/dashboard']);
    expect(jsonServiceSpy.getRol).not.toHaveBeenCalled();
  });

  it('debería cargar roles desde el servicio JSON si el usuario tiene permisos', () => {
    sessionStorage.setItem('currentUser', JSON.stringify({ rol: 'admin' }));

    component.ngOnInit();

    expect(jsonServiceSpy.getRol).toHaveBeenCalled();
    expect(component.roles.length).toBe(mockRoles.length);
    expect(component.rol).toBe(mockRoles[0]);
  });

  it('debería validar correctamente una contraseña segura', () => {
    expect(component.validarContrasena('Abcdef1!')).toBeTrue();
    expect(component.validarContrasena('Abcdefg1')).toBeFalse();
    expect(component.validarContrasena('abcdef1!')).toBeFalse();
    expect(component.validarContrasena('Abcdefg!')).toBeFalse();
    expect(component.validarContrasena('A1!')).toBeFalse();
  });

  it('debería mostrar alerta si faltan campos obligatorios', () => {
    component.nombre = '';
    component.apellidos = 'User';
    component.correo = 'test@test.com';
    component.password = 'Abcd123!';

    component.registrarUsuario();

    expect(component.alerta).toBeTruthy();
    expect(component.alerta?.tipo).toBe('danger');
    expect(usuarioServiceSpy.createUsuario).not.toHaveBeenCalled();
  });

  it('debería mostrar alerta si la contraseña no es válida', () => {
    component.nombre = 'Test';
    component.apellidos = 'User';
    component.correo = 'test@test.com';
    component.password = '123';

    component.registrarUsuario();

    expect(component.alerta).toBeTruthy();
    expect(component.alerta?.tipo).toBe('danger');
    expect(usuarioServiceSpy.createUsuario).not.toHaveBeenCalled();
  });

  it('debería registrar usuario correctamente y limpiar formulario', fakeAsync(() => {
    sessionStorage.setItem('currentUser', JSON.stringify({ rol: 'admin' }));
    component.ngOnInit();
    tick();
    
    component.nombre = 'Test';
    component.apellidos = 'User';
    component.correo = 'test@test.com';
    component.password = 'Abcd123!';
    component.rol = 'usuario';

    usuarioServiceSpy.createUsuario.and.returnValue(of({} as Usuario));

    component.registrarUsuario();
    tick();

    expect(usuarioServiceSpy.createUsuario).toHaveBeenCalled();
    expect(component.alerta?.tipo).toBe('success');
    
    expect(component.nombre).toBe('');
    expect(component.apellidos).toBe('');
    expect(component.correo).toBe('');
    expect(component.password).toBe('');
    expect(component.rol).toBe(mockRoles[0]);
  }));

  it('debería mostrar alerta si ocurre un error al registrar usuario', fakeAsync(() => {
    sessionStorage.setItem('currentUser', JSON.stringify({ rol: 'jefatura' }));
    component.ngOnInit();
    tick();

    component.nombre = 'Test';
    component.apellidos = 'User';
    component.correo = 'test@test.com';
    component.password = 'Abcd123!';
    component.rol = 'usuario';

    usuarioServiceSpy.createUsuario.and.returnValue(
      throwError(() => new Error('Error backend'))
    );

    component.registrarUsuario();
    tick();

    expect(usuarioServiceSpy.createUsuario).toHaveBeenCalled();
    expect(component.alerta).toBeTruthy();
    expect(component.alerta?.tipo).toBe('danger');
    expect(component.nombre).toBe('Test'); 
  }));

  it('debería limpiar el formulario correctamente', () => {
    component.roles = mockRoles;
    
    component.nombre = 'A';
    component.apellidos = 'B';
    component.correo = 'C';
    component.password = 'D';
    component.rol = 'jefatura';

    component.limpiarFormulario();

    expect(component.nombre).toBe('');
    expect(component.apellidos).toBe('');
    expect(component.correo).toBe('');
    expect(component.password).toBe('');
    expect(component.rol).toBe(mockRoles[0]);
  });
});