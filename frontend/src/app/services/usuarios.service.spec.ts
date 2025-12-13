import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { UsuarioService } from './usuarios.service';

type MockUsuario = { id: number, nombre: string, correo: string, password: string };

describe('UsuarioService', () => {
  let service: UsuarioService;
  let httpMock: HttpTestingController;
  const apiUrl = 'http://localhost:8080/usuarios';
  
  const mockUsuarios: MockUsuario[] = [
    { id: 1, nombre: 'Admin', correo: 'admin@test.com', password: 'password123' },
    { id: 2, nombre: 'User', correo: 'user@test.com', password: 'securepass' }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [UsuarioService]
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


  it('debería obtener la lista de usuarios (GET)', () => {
    service.getUsuarios().subscribe((data: any) => {
      expect(data.length).toBe(2);
      expect(data).toEqual(mockUsuarios);
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockUsuarios);
  });

  it('debería obtener un usuario por ID (GET)', () => {
    const mockUsuario = mockUsuarios[0];
    const usuarioId = 1;

    service.getUsuarioById(usuarioId).subscribe((data: any) => {
      expect(data).toEqual(mockUsuario as any);
    });

    const req = httpMock.expectOne(`${apiUrl}/${usuarioId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockUsuario);
  });

  it('debería crear un nuevo usuario (POST)', () => {
    const newUsuario: MockUsuario = { id: 3, nombre: 'NewUser', correo: 'new@test.com', password: '123' };

    service.createUsuario(newUsuario as any).subscribe((data: any) => {
      expect(data).toEqual(newUsuario);
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newUsuario);
    req.flush(newUsuario);
  });

  it('debería actualizar un usuario existente (PUT)', () => {
    const updatedUsuario: MockUsuario = { ...mockUsuarios[0], nombre: 'Admin Modificado' };
    const usuarioId = 1;

    service.updateUsuario(usuarioId, updatedUsuario as any).subscribe((data: any) => {
      expect(data).toEqual(updatedUsuario);
    });

    const req = httpMock.expectOne(`${apiUrl}/${usuarioId}`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updatedUsuario);
    req.flush(updatedUsuario);
  });

  it('debería eliminar un usuario por ID (DELETE)', () => {
    const usuarioId = 1;

    service.deleteUsuario(usuarioId).subscribe(response => {
      expect(response).toBeUndefined();
    });

    const req = httpMock.expectOne(`${apiUrl}/${usuarioId}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null); 
  });
  
  
  it('login: debería devolver el usuario si las credenciales son correctas', () => {
    const correo = 'admin@test.com';
    const password = 'password123';

    service.login(correo, password).subscribe((user: any) => {
      expect(user).not.toBeNull();
      expect(user.correo).toBe(correo);
      expect(user.nombre).toBe('Admin');
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('GET');
    
    req.flush(mockUsuarios);
  });

  it('login: debería devolver null si el correo no existe', () => {
    const correo = 'unknown@test.com';
    const password = 'password123';

    service.login(correo, password).subscribe((user: any) => {
      expect(user).toBeNull();
    });

    const req = httpMock.expectOne(apiUrl);
    req.flush(mockUsuarios);
  });

  it('login: debería devolver null si la contraseña es incorrecta', () => {
    const correo = 'admin@test.com';
    const password = 'wrongpassword';

    service.login(correo, password).subscribe((user: any) => {
      expect(user).toBeNull();
    });

    const req = httpMock.expectOne(apiUrl);
    req.flush(mockUsuarios);
  });
});