import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Perfil } from './perfil';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

describe('Perfil Component', () => {
  let component: Perfil;
  let fixture: ComponentFixture<Perfil>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Perfil, FormsModule, CommonModule]
    }).compileComponents();

    fixture = TestBed.createComponent(Perfil);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    sessionStorage.clear();
    localStorage.clear();
  });

  it('debería crearse', () => {
    expect(component).toBeTruthy();
  });

  it('ngOnInit debería cargar currentUser desde sessionStorage', () => {
    const mockUser = { email: 'test@user.com', name: 'Test User' };
    sessionStorage.setItem('currentUser', JSON.stringify(mockUser));

    component.ngOnInit();

    expect(component.currentUser).toEqual(mockUser);
  });

  it('ngOnInit debería dejar currentUser en null si no hay sessionStorage', () => {
    component.ngOnInit();
    expect(component.currentUser).toBeNull();
  });

  it('actualizarDatos debería actualizar correo y contraseña correctamente', () => {
    const mockUser = { email: 'test@user.com', name: 'Test User', password: '123' };
    sessionStorage.setItem('currentUser', JSON.stringify(mockUser));
    localStorage.setItem('usuarios', JSON.stringify([mockUser]));

    component.ngOnInit();
    component.nuevoCorreo = 'nuevo@user.com';
    component.nuevaPassword = '456';

    spyOn(window, 'alert');

    component.actualizarDatos();

    const updatedUser = JSON.parse(localStorage.getItem('usuarios')!)[0];
    expect(updatedUser.email).toBe('nuevo@user.com');
    expect(updatedUser.password).toBe('456');
    expect(component.currentUser!.email).toBe('nuevo@user.com');
    expect(component.nuevoCorreo).toBe('');
    expect(component.nuevaPassword).toBe('');
    expect(window.alert).toHaveBeenCalledWith('Datos actualizados correctamente.');
  });

  it('actualizarDatos no debería hacer nada si currentUser es null', () => {
    component.currentUser = null;
    spyOn(window, 'alert');
    component.actualizarDatos();
    expect(window.alert).not.toHaveBeenCalled();
  });

  it('actualizarDatos debería alertar si usuario no se encuentra en localStorage', () => {
    const mockUser = { email: 'test@user.com', name: 'Test User' };
    sessionStorage.setItem('currentUser', JSON.stringify(mockUser));
    localStorage.setItem('usuarios', JSON.stringify([]));

    component.ngOnInit();

    spyOn(window, 'alert');

    component.actualizarDatos();

    expect(window.alert).toHaveBeenCalledWith('Error: Usuario no encontrado.');
  });
});
