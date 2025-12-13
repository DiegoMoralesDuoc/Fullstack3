import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Register } from './register';
import { Router } from '@angular/router';
import { JsonService } from '../../services/json.service';
import { UsuarioService } from '../../services/usuarios.service';
import { of, throwError } from 'rxjs';
import { Usuario } from '../../models/usuario';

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
  });

  it('debería crearse', () => {
    expect(component).toBeTruthy();
  });

  it('debería redirigir si el usuario no tiene permisos', () => {
    sessionStorage.setItem('currentUser', JSON.stringify({ rol: 'USER' }));
    spyOn(window, 'alert');

    component.ngOnInit();

    expect(window.alert).toHaveBeenCalled();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/dashboard']);
  });

  it('debería cargar roles desde el servicio JSON si el usuario tiene permisos', () => {
    sessionStorage.setItem(
      'currentUser',
      JSON.stringify({ rol: 'Admin' })
    );

    jsonServiceSpy.getRol.and.returnValue(of(['Admin', 'USER']));

    component.ngOnInit();

    expect(component.roles.length).toBe(2);
    expect(component.rol).toBe('Admin');
  });

  it('debería validar correctamente una contraseña segura', () => {
    expect(component.validarContrasena('Abcdef1!')).toBeTrue();
    expect(component.validarContrasena('abc')).toBeFalse();
  });

  it('debería mostrar alerta si faltan campos obligatorios', () => {
    component.nombre = '';
    component.apellidos = '';
    component.correo = '';
    component.password = '';

    component.registrarUsuario();

    expect(component.alerta).toBeTruthy();
    expect(component.alerta?.tipo).toBe('danger');
  });

  it('debería mostrar alerta si la contraseña no es válida', () => {
    component.nombre = 'Test';
    component.apellidos = 'User';
    component.correo = 'test@test.com';
    component.password = '123';

    component.registrarUsuario();

    expect(component.alerta).toBeTruthy();
    expect(component.alerta?.tipo).toBe('danger');
  });

  it('debería registrar usuario correctamente', () => {
    component.roles = ['USER'];
    component.rol = 'USER';

    component.nombre = 'Test';
    component.apellidos = 'User';
    component.correo = 'test@test.com';
    component.password = 'Abcd123!';

    usuarioServiceSpy.createUsuario.and.returnValue(of({} as Usuario));

    component.registrarUsuario();

    expect(usuarioServiceSpy.createUsuario).toHaveBeenCalled();
    expect(component.alerta?.tipo).toBe('success');
    expect(component.nombre).toBe('');
    expect(component.apellidos).toBe('');
    expect(component.correo).toBe('');
  });

  it('debería mostrar alerta si ocurre un error al registrar usuario', () => {
    component.roles = ['USER'];
    component.rol = 'USER';

    component.nombre = 'Test';
    component.apellidos = 'User';
    component.correo = 'test@test.com';
    component.password = 'Abcd123!';

    usuarioServiceSpy.createUsuario.and.returnValue(
      throwError(() => new Error('Error backend'))
    );

    component.registrarUsuario();

    expect(component.alerta).toBeTruthy();
    expect(component.alerta?.tipo).toBe('danger');
  });

  it('debería limpiar el formulario correctamente', () => {
    component.roles = ['USER'];
    component.nombre = 'A';
    component.apellidos = 'B';
    component.correo = 'C';
    component.password = 'D';
    component.rol = 'USER';

    component.limpiarFormulario();

    expect(component.nombre).toBe('');
    expect(component.apellidos).toBe('');
    expect(component.correo).toBe('');
    expect(component.password).toBe('');
    expect(component.rol).toBe('USER');
  });
});
