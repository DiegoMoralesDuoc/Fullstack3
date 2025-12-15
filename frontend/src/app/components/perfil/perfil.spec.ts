import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Perfil } from './perfil';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

describe('Perfil Component', () => {
  let component: Perfil;
  let fixture: ComponentFixture<Perfil>;

  const mockUser = { 
    id: 1, 
    nombre: 'Test', 
    apellidos: 'User', 
    correo: 'test@user.com', 
    rol: 'user', 
    password: '123456' 
  };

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
    sessionStorage.setItem('currentUser', JSON.stringify(mockUser));
    component.ngOnInit();
    expect(component.currentUser).toEqual(mockUser);
  });

  it('ngOnInit debería dejar currentUser en null si no hay sessionStorage', () => {
    component.ngOnInit();
    expect(component.currentUser).toBeNull();
  });

  it('actualizarDatos debería actualizar correo y contraseña correctamente', () => {
      sessionStorage.setItem('currentUser', JSON.stringify(mockUser));

      component.ngOnInit();
      component.nuevoCorreo = 'nuevo@user.com';
      component.nuevaPassword = '456';

      spyOn(window, 'alert');

      component.actualizarDatos();

      const storedUser = JSON.parse(sessionStorage.getItem('currentUser')!);

      expect(storedUser.correo).toBe('nuevo@user.com');
      expect(storedUser.password).toBe('456');
      expect(component.currentUser!.correo).toBe('nuevo@user.com');
      expect(component.nuevoCorreo).toBe('');
      expect(component.nuevaPassword).toBe('');
      expect(window.alert).toHaveBeenCalledWith('Datos actualizados correctamente'); 
    });

  it('actualizarDatos no debería hacer nada si currentUser es null', () => {
    component.currentUser = null;
    spyOn(window, 'alert');
    component.actualizarDatos();
    expect(window.alert).not.toHaveBeenCalled();
  });
});
