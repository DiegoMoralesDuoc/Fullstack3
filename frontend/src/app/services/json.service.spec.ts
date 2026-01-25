import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { JsonService } from './json.service';

describe('JsonService', () => {
  let service: JsonService;
  let httpMock: HttpTestingController;

  const paths = {
    regionComuna: '/assets/regiones-comunas.json',
    marcas: '/assets/marcas.json',
    modelosHerramientas: '/assets/modelos-herramientas.json',
    materiales: '/assets/materiales.json',
    rol: '/assets/rol.json',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [JsonService]
    });
    
    service = TestBed.inject(JsonService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
  
  it('debería obtener roles (GET)', () => {
    const mockData = ['Administrador', 'Usuario', 'Invitado'];

    service.getRol().subscribe(data => {
      expect(data.length).toBe(3);
      expect(data).toEqual(mockData);
    });

    const req = httpMock.expectOne(paths.rol);
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });
});