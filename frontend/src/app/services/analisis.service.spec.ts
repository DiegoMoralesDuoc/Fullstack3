import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AnalisisService } from './analisis.service';
import { Analisis } from '../models/analisis';

describe('AnalisisService', () => {
  let service: AnalisisService;
  let httpMock: HttpTestingController;
  const apiUrl = '/api/analisis';

  const mockAnalisisList: Analisis[] = [
    { id: 1, nombre: 'Glucosa', tipo: 'Sangre', fechaCreacion: new Date('2025-12-15') },
    { id: 2, nombre: 'Colesterol', tipo: 'Sangre', fechaCreacion: new Date('2025-12-15') }
  ];

  const newAnalisis: Analisis = { id: 3, nombre: 'Orina', tipo: 'Orina', fechaCreacion: new Date('2025-12-15') };
  const updatedAnalisis: Analisis = { id: 1, nombre: 'Glucosa Modificada', tipo: 'Sangre', fechaCreacion: new Date('2025-12-15') };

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
    service.getAnalisis().subscribe(data => {
      expect(data).toEqual(mockAnalisisList);
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockAnalisisList);
  });

  it('debería obtener un análisis por ID (GET)', () => {
    service.getAnalisisById(1).subscribe(data => {
      expect(data).toEqual(mockAnalisisList[0]);
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('GET');
    req.flush(mockAnalisisList[0]);
  });

  it('debería crear un nuevo análisis (POST)', () => {
    service.createAnalisis(newAnalisis).subscribe(data => {
      expect(data).toEqual(newAnalisis);
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newAnalisis);
    req.flush(newAnalisis);
  });

  it('debería actualizar un análisis existente (PUT)', () => {
    service.updateAnalisis(1, updatedAnalisis).subscribe(data => {
      expect(data).toEqual(updatedAnalisis);
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updatedAnalisis);
    req.flush(updatedAnalisis);
  });

  it('debería eliminar un análisis por ID (DELETE)', () => {
    service.deleteAnalisis(1).subscribe(response => {
      expect(response).toBeNull();
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null); 
  });
});