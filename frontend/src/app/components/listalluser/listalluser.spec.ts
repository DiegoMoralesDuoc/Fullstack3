import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Listalluser } from './listalluser';

describe('Listalluser Component', () => {
  let component: Listalluser;
  let fixture: ComponentFixture<Listalluser>;

  const usuariosMock = [
    { name: 'Juan', email: 'juan@example.com', rol: 'admin' },
    { name: 'Ana', email: 'ana@example.com', rol: 'user' }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Listalluser]
    }).compileComponents();

    fixture = TestBed.createComponent(Listalluser);
    component = fixture.componentInstance;

    // Inicializamos localStorage con usuarios de prueba
    localStorage.setItem('usuarios', JSON.stringify(usuariosMock));
  });

  it('debería crearse', () => {
    expect(component).toBeTruthy();
  });

  it('ngOnInit debería cargar usuarios desde localStorage', () => {
    component.ngOnInit();
    expect(component.usuarios.length).toBe(2);
    expect(component.usuarios[0].name).toBe('Juan');
  });

  it('eliminarUsuario debería eliminar un usuario si confirma', fakeAsync(() => {
    component.ngOnInit();

    spyOn(window, 'confirm').and.returnValue(true);

    component.eliminarUsuario('juan@example.com');
    tick();

    expect(component.usuarios.length).toBe(1);
    expect(component.usuarios[0].email).toBe('ana@example.com');
  }));

  it('eliminarUsuario no debería eliminar si cancela', fakeAsync(() => {
    component.ngOnInit();

    spyOn(window, 'confirm').and.returnValue(false);

    component.eliminarUsuario('juan@example.com');
    tick();

    expect(component.usuarios.length).toBe(2);
  }));
});
