import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AnalisisService } from './analisis.service';

type MockAnalisis = { id: number, nombre: string };

describe('AnalisisService', () => {
  let service: AnalisisService;
  let httpMock: HttpTestingController;
  const apiUrl = 'http://localhost:8080/analisis';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AnalisisService]
    });
    
    service = TestBed.inject(AnalisisService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('debería obtener la lista de análisis (GET)', () => {
    const mockAnalisis: MockAnalisis[] = [
      { id: 1, nombre: 'Glucosa' },
      { id: 2, nombre: 'Colesterol' }
    ];

    service.getAnalisis().subscribe((data: any) => {
      expect(data.length).toBe(2);
      expect(data).toEqual(mockAnalisis);
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockAnalisis);
  });

  it('debería obtener un análisis por ID (GET)', () => {
    const mockAnalisis: MockAnalisis = { id: 1, nombre: 'Glucosa' };
    const analisisId = 1;

    service.getAnalisisById(analisisId).subscribe((data: any) => {
      expect(data).toEqual(mockAnalisis as any);
    });

    const req = httpMock.expectOne(`${apiUrl}/${analisisId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockAnalisis);
  });

  it('debería crear un nuevo análisis (POST)', () => {
    const newAnalisis: MockAnalisis = { id: 3, nombre: 'Orina' };

    service.createAnalisis(newAnalisis as any).subscribe((data: any) => {
      expect(data).toEqual(newAnalisis);
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newAnalisis);
    req.flush(newAnalisis);
  });

  it('debería actualizar un análisis existente (PUT)', () => {
    const updatedAnalisis: MockAnalisis = { id: 1, nombre: 'Glucosa Modificada' };
    const analisisId = 1;

    service.updateAnalisis(analisisId, updatedAnalisis as any).subscribe((data: any) => {
      expect(data).toEqual(updatedAnalisis);
    });

    const req = httpMock.expectOne(`${apiUrl}/${analisisId}`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updatedAnalisis);
    req.flush(updatedAnalisis);
  });

  it('debería eliminar un análisis por ID (DELETE)', () => {
    const analisisId = 1;

    service.deleteAnalisis(analisisId).subscribe(response => {
      expect(response).toBeUndefined();
    });

    const req = httpMock.expectOne(`${apiUrl}/${analisisId}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null); 
  });
});