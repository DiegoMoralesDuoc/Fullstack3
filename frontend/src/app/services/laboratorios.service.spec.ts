import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { LaboratorioService } from './laboratorios.service';
import { Laboratorio } from '../models/laboratorio';
import { Usuario } from '../models/usuario';
import { Analisis } from '../models/analisis';

describe('LaboratorioService', () => {

  let service: LaboratorioService;
  let httpMock: HttpTestingController;

  const mockJefe: Usuario = { id: 1, nombre: 'Admin', apellidos: 'AdminApellido', correo: 'admin@test.com', password: '123', rol: 'admin' };
  const mockAnalisis: Analisis = { id: 1, nombre: 'Glucosa', tipo: 'Sangre', fechaCreacion: new Date('2025-12-15') };

  const mockLaboratorios: Laboratorio[] = [
    {
      id: 1,
      nombre: 'Laboratorio Central',
      region: 'Metropolitana',
      comuna: 'Santiago',
      direccion: 'Calle A',
      tipoanalisis: 'General',
      jefe: mockJefe,
      analisis: mockAnalisis
    },
    {
      id: 2,
      nombre: 'Laboratorio Sur',
      region: 'Los Lagos',
      comuna: 'Puerto Montt',
      direccion: 'Calle B',
      tipoanalisis: 'Bioquímica',
      analisis: mockAnalisis
    }
  ];

  const newLaboratorio: Laboratorio = {
    id: 3,
    nombre: 'Laboratorio Norte',
    region: 'Metropolitana',
    comuna: 'Huechuraba',
    direccion: 'Calle C',
    tipoanalisis: 'Microbiología',
    analisis: mockAnalisis
  };

  const updatedLaboratorio: Laboratorio = {
    id: 1,
    nombre: 'Laboratorio Central Modificado',
    region: 'Metropolitana',
    comuna: 'Santiago',
    direccion: 'Calle A Modificada',
    tipoanalisis: 'General',
    jefe: mockJefe,
    analisis: mockAnalisis
  };

  let serviceUrl: string;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [LaboratorioService]
    });

    service = TestBed.inject(LaboratorioService);
    httpMock = TestBed.inject(HttpTestingController);
    serviceUrl = (service as any).apiUrl; 
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });


  it('debería eliminar un laboratorio por ID (DELETE)', () => {
    const id = 1;
    service.deleteLaboratorio(id).subscribe(response => {
      expect(response).toBeNull(); 
    });

    const req = httpMock.expectOne(`${serviceUrl}/${id}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null); 
  });
});