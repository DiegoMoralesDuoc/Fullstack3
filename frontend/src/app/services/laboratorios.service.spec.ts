import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { LaboratorioService } from './laboratorios.service';

type MockLaboratorio = { id: number, nombre: string, direccion?: string };

describe('LaboratorioService', () => {
  let service: LaboratorioService;
  let httpMock: HttpTestingController;
  const apiUrl = 'http://localhost:8080/laboratorios';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [LaboratorioService]
    });
    
    service = TestBed.inject(LaboratorioService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('debería obtener la lista de laboratorios (GET)', () => {
    const mockLaboratorios: MockLaboratorio[] = [
      { id: 1, nombre: 'Laboratorio Central', direccion: 'Calle A' },
      { id: 2, nombre: 'Laboratorio Sur', direccion: 'Calle B' }
    ];

    service.getLaboratorios().subscribe((data: any) => {
      expect(data.length).toBe(2);
      expect(data).toEqual(mockLaboratorios);
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockLaboratorios);
  });

  it('debería obtener un laboratorio por ID (GET)', () => {
    const mockLaboratorio: MockLaboratorio = { id: 1, nombre: 'Laboratorio Central' };
    const laboratorioId = 1;

    service.getLaboratorioById(laboratorioId).subscribe((data: any) => {
      expect(data).toEqual(mockLaboratorio as any);
    });

    const req = httpMock.expectOne(`${apiUrl}/${laboratorioId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockLaboratorio);
  });

  it('debería crear un nuevo laboratorio (POST)', () => {
    const newLaboratorio: MockLaboratorio = { id: 3, nombre: 'Laboratorio Norte' };

    service.createLaboratorio(newLaboratorio as any).subscribe((data: any) => {
      expect(data).toEqual(newLaboratorio);
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newLaboratorio);
    req.flush(newLaboratorio);
  });

  it('debería actualizar un laboratorio existente (PUT)', () => {
    const updatedLaboratorio: MockLaboratorio = { id: 1, nombre: 'Laboratorio Central Modificado' };
    const laboratorioId = 1;

    service.updateLaboratorio(laboratorioId, updatedLaboratorio as any).subscribe((data: any) => {
      expect(data).toEqual(updatedLaboratorio);
    });

    const req = httpMock.expectOne(`${apiUrl}/${laboratorioId}`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updatedLaboratorio);
    req.flush(updatedLaboratorio);
  });

  it('debería eliminar un laboratorio por ID (DELETE)', () => {
    const laboratorioId = 1;

    service.deleteLaboratorio(laboratorioId).subscribe(response => {
      expect(response).toBeUndefined();
    });

    const req = httpMock.expectOne(`${apiUrl}/${laboratorioId}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null); 
  });
});