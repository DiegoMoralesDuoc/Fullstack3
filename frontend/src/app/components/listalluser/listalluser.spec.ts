import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Listalluser } from './listalluser';
import { Usuario } from '../../models/usuario';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import Swal, { SweetAlertResult } from 'sweetalert2'; 

const API_URL = 'http://localhost:8080/usuarios';

const usuariosMock: Usuario[] = [
  { id: 1, nombre: 'Juan', apellidos: 'Pérez', correo: 'juan@example.com', rol: 'admin', password: '123456' },
  { id: 2, nombre: 'Ana', apellidos: 'Gómez', correo: 'ana@example.com', rol: 'user', password: 'abcdef' }
];

const swalConfirmed: SweetAlertResult = {
  isConfirmed: true,
  isDenied: false,
  isDismissed: false,
  value: true,
};

const swalCanceled: SweetAlertResult = {
  isConfirmed: false,
  isDenied: false,
  isDismissed: true,
  dismiss: Swal.DismissReason.cancel,
};


describe('Listalluser Component', () => {
  let component: Listalluser;
  let fixture: ComponentFixture<Listalluser>;
  let httpMock: HttpTestingController;
  let swalFireSpy: jasmine.Spy;

  beforeEach(async () => {
    swalFireSpy = spyOn(Swal, 'fire').and.returnValue(Promise.resolve(swalConfirmed));

    await TestBed.configureTestingModule({
      imports: [Listalluser, HttpClientTestingModule]
    }).compileComponents();

    fixture = TestBed.createComponent(Listalluser);
    component = fixture.componentInstance;
    
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    swalFireSpy.calls.reset();
  });

  it('debería crearse', () => {
    fixture.detectChanges(); 
    
    httpMock.expectOne(API_URL).flush(usuariosMock); 
    expect(component).toBeTruthy();
  });

  describe('ngOnInit / cargarUsuarios', () => {
    it('debería cargar usuarios desde la API al inicializar', () => {
        fixture.detectChanges(); 

        const req = httpMock.expectOne(API_URL);
        expect(req.request.method).toBe('GET');
        req.flush(usuariosMock);

        expect(component.usuarios.length).toBe(2);
        expect(component.usuarios[0].nombre).toBe('Juan');
    });
    
    it('debería manejar errores de carga de usuarios', () => {
        spyOn(console, 'error');
        fixture.detectChanges(); 
        
        const req = httpMock.expectOne(API_URL);
        req.error(new ErrorEvent('Network error'));

        expect(component.usuarios.length).toBe(0);
        expect(swalFireSpy).toHaveBeenCalledWith('Error', 'No se pudieron cargar los usuarios', 'error');
        expect(console.error).toHaveBeenCalled();
    });
  });

  describe('eliminarUsuario', () => {
    it('debería eliminar un usuario si confirma y recargar la lista', fakeAsync(() => {
        const idToDelete = 1;
        // Usamos el mock completo
        swalFireSpy.and.returnValue(Promise.resolve(swalConfirmed));
        
        component.ngOnInit();
        httpMock.expectOne(API_URL).flush(usuariosMock);
        expect(component.usuarios.length).toBe(2);

        component.eliminarUsuario(idToDelete);
        tick(); 

        const reqDelete = httpMock.expectOne(`${API_URL}/${idToDelete}`);
        expect(reqDelete.request.method).toBe('DELETE');
        reqDelete.flush({}); 

        const updatedUsers = usuariosMock.filter(u => u.id !== idToDelete);
        const reqReload = httpMock.expectOne(API_URL);
        reqReload.flush(updatedUsers);
        
        tick(); 

        expect(swalFireSpy).toHaveBeenCalledWith('Eliminado', 'Usuario eliminado correctamente', 'success');
        expect(component.usuarios.length).toBe(1); 
   }));

    it('no debería eliminar si cancela', fakeAsync(() => {
        const idToDelete = 1;
        // Usamos el mock completo de cancelación
        swalFireSpy.and.returnValue(Promise.resolve(swalCanceled));
        
        component.ngOnInit();
        httpMock.expectOne(API_URL).flush(usuariosMock);
        expect(component.usuarios.length).toBe(2);

        component.eliminarUsuario(idToDelete);
        tick(); 

        httpMock.expectNone(`${API_URL}/${idToDelete}`);
        
        expect(component.usuarios.length).toBe(2);
   }));
    
    it('debería manejar errores de la API al eliminar', fakeAsync(() => {
        const idToDelete = 1;
        spyOn(console, 'error');
        swalFireSpy.and.returnValue(Promise.resolve(swalConfirmed));

        component.ngOnInit();
        httpMock.expectOne(API_URL).flush(usuariosMock);
        expect(component.usuarios.length).toBe(2);

        component.eliminarUsuario(idToDelete);
        tick();

        const reqDelete = httpMock.expectOne(`${API_URL}/${idToDelete}`);
        reqDelete.error(new ErrorEvent('Server error'), { status: 500, statusText: 'Server Error' });
        
        tick();

        expect(swalFireSpy).toHaveBeenCalledWith('Error', 'No se pudo eliminar el usuario', 'error');
        expect(console.error).toHaveBeenCalled();
        expect(component.usuarios.length).toBe(2); 
    }));
  });
});