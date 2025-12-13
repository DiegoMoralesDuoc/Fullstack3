import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { JsonService, MaterialCategoria } from './json.service';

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

  it('debería obtener regiones y comunas (GET)', () => {
    const mockData = [
      { region: 'Valparaíso', comunas: ['Viña del Mar', 'Valparaíso'] },
      { region: 'Metropolitana', comunas: ['Santiago', 'Providencia'] }
    ];

    service.getRegionesYComunas().subscribe(data => {
      expect(data.length).toBe(2);
      expect(data).toEqual(mockData);
    });

    const req = httpMock.expectOne(paths.regionComuna);
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  it('debería obtener marcas (GET)', () => {
    const mockData = ['Bosch', 'DeWalt', 'Makita'];

    service.getMarcas().subscribe(data => {
      expect(data.length).toBe(3);
      expect(data).toEqual(mockData);
    });

    const req = httpMock.expectOne(paths.marcas);
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  it('debería obtener modelos de herramientas (GET)', () => {
    const mockData = [
      { marca: 'Bosch', modelos: ['Modelo A', 'Modelo B'] },
      { marca: 'Makita', modelos: ['Modelo Z', 'Modelo Y'] }
    ];

    service.getModelosHerramientas().subscribe(data => {
      expect(data.length).toBe(2);
      expect(data).toEqual(mockData);
    });

    const req = httpMock.expectOne(paths.modelosHerramientas);
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  it('debería obtener materiales con categorías (GET)', () => {
    const mockData: MaterialCategoria[] = [
      { 
        categoria: 'Madera', 
        materiales: [{ nombre: 'Pino', tamano: '2x4' }] 
      },
      { 
        categoria: 'Metal', 
        materiales: [{ nombre: 'Acero', tamano: '3mm' }] 
      }
    ];

    service.getMateriales().subscribe(data => {
      expect(data.length).toBe(2);
      expect(data).toEqual(mockData);
      expect(data[0].materiales[0].nombre).toBe('Pino');
    });

    const req = httpMock.expectOne(paths.materiales);
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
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