import { TestBed, waitForAsync } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { UsuarioService } from './usuarios.service';
import { Usuario } from '../models/usuario';

describe('UsuarioService', () => {
  let service: UsuarioService;
  let httpMock: HttpTestingController;
  
  const mockUsuarios: Usuario[] = [
    { id: 1, nombre: 'Admin', apellidos: 'AdminApellido', correo: 'admin@test.com', password: 'password123', rol: 'admin' },
    { id: 2, nombre: 'User', apellidos: 'UserApellido', correo: 'user@test.com', password: 'securepass', rol: 'usuario' }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        UsuarioService,
      ]
    });
    
    service = TestBed.inject(UsuarioService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getUsuarios: debería obtener la lista de usuarios', () => {
    service.getUsuarios().subscribe((data: Usuario[]) => {
      expect(data.length).toBe(2);
      expect(data).toEqual(mockUsuarios);
    });

    const req = httpMock.expectOne((service as any).apiUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockUsuarios);
  });

  it('getUsuarioById: debería obtener un usuario por ID', () => {
    const usuarioId = 1;
    service.getUsuarioById(usuarioId).subscribe((data: Usuario) => {
      expect(data).toEqual(mockUsuarios[0]);
    });

    const req = httpMock.expectOne(`${(service as any).apiUrl}/${usuarioId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockUsuarios[0]);
  });

  it('createUsuario: debería crear un nuevo usuario', () => {
    const newUsuario: Usuario = { id: 3, nombre: 'NewUser', apellidos: 'NewApellido', correo: 'new@test.com', password: '123', rol: 'usuario' };

    service.createUsuario(newUsuario).subscribe((data: Usuario) => {
      expect(data).toEqual(newUsuario);
    });

    const req = httpMock.expectOne((service as any).apiUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newUsuario);
    req.flush(newUsuario);
  });

  it('updateUsuario: debería actualizar un usuario existente', () => {
    const updatedUsuario: Usuario = { ...mockUsuarios[0], nombre: 'Admin Modificado' };
    const usuarioId = 1;

    service.updateUsuario(usuarioId, updatedUsuario).subscribe((data: Usuario) => {
      expect(data).toEqual(updatedUsuario);
    });

    const req = httpMock.expectOne(`${(service as any).apiUrl}/${usuarioId}`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updatedUsuario);
    req.flush(updatedUsuario);
  });

  it('deleteUsuario: debería eliminar un usuario por ID', () => {
    const usuarioId = 1;

    service.deleteUsuario(usuarioId).subscribe(response => {5
      expect(response).toBeNull(); 
    });

    const req = httpMock.expectOne(`${(service as any).apiUrl}/${usuarioId}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null); 
  });

  it('login: debería devolver el usuario si las credenciales son correctas', waitForAsync(() => {
    service.login('admin@test.com', 'password123').subscribe((user: Usuario | null) => {
      expect(user).not.toBeNull();
      expect(user?.correo).toBe('admin@test.com');
      expect(user?.nombre).toBe('Admin');
    });

    const req = httpMock.expectOne((service as any).apiUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockUsuarios);
  }));

  it('login: debería devolver null si el correo no existe', waitForAsync(() => {
    service.login('unknown@test.com', 'password123').subscribe((user: Usuario | null) => {
      expect(user).toBeNull();
    });

    const req = httpMock.expectOne((service as any).apiUrl);
    req.flush(mockUsuarios);
  }));

  it('login: debería devolver null si la contraseña es incorrecta', waitForAsync(() => {
    service.login('admin@test.com', 'wrongpassword').subscribe((user: Usuario | null) => {
      expect(user).toBeNull();
    });

    const req = httpMock.expectOne((service as any).apiUrl);
    req.flush(mockUsuarios);
  }));
});