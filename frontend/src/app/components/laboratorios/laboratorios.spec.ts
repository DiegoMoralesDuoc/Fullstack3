import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Laboratorios } from './laboratorios';
import { FormBuilder } from '@angular/forms';
import { JsonService } from '../../services/json.service';
import { LaboratorioService } from '../../services/laboratorios.service';
import { UsuarioService } from '../../services/usuarios.service';
import { AnalisisService } from '../../services/analisis.service';
import { of } from 'rxjs';
import { Laboratorio } from '../../models/laboratorio';
import { Usuario } from '../../models/usuario';
import { Analisis } from '../../models/analisis';

describe('Laboratorios Component', () => {
  let component: Laboratorios;
  let fixture: ComponentFixture<Laboratorios>;
  let laboratorioServiceSpy: jasmine.SpyObj<LaboratorioService>;
  let usuarioServiceSpy: jasmine.SpyObj<UsuarioService>;
  let jsonServiceSpy: jasmine.SpyObj<JsonService>;
  let analisisServiceSpy: jasmine.SpyObj<AnalisisService>;

  const jefeMock: Usuario = {
    id: 1,
    nombre: 'Juan',
    apellidos: 'Pérez',
    correo: 'juan@lab.cl',
    password: '123456',
    rol: 'Jefatura'
  };

  const analisisMock: Analisis = {
    id: 1,
    nombre: 'Analisis A',
    tipo: 'Tipo A',
    fechaCreacion: new Date()
  };

  beforeEach(async () => {
    laboratorioServiceSpy = jasmine.createSpyObj('LaboratorioService', [
      'getLaboratorios',
      'createLaboratorio',
      'updateLaboratorio',
      'deleteLaboratorio'
    ]);

    usuarioServiceSpy = jasmine.createSpyObj('UsuarioService', ['getUsuarios']);
    jsonServiceSpy = jasmine.createSpyObj('JsonService', ['getRegionesYComunas']);
    analisisServiceSpy = jasmine.createSpyObj('AnalisisService', ['getAnalisis']);

    laboratorioServiceSpy.getLaboratorios.and.returnValue(of([]));
    usuarioServiceSpy.getUsuarios.and.returnValue(of([jefeMock]));
    jsonServiceSpy.getRegionesYComunas.and.returnValue(of([{ region: 'Región A', comunas: ['Comuna A'] }]));
    analisisServiceSpy.getAnalisis.and.returnValue(of([analisisMock]));

    await TestBed.configureTestingModule({
      imports: [Laboratorios],
      providers: [
        FormBuilder,
        { provide: LaboratorioService, useValue: laboratorioServiceSpy },
        { provide: UsuarioService, useValue: usuarioServiceSpy },
        { provide: JsonService, useValue: jsonServiceSpy },
        { provide: AnalisisService, useValue: analisisServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Laboratorios);
    component = fixture.componentInstance;
    component.ngOnInit();
    fixture.detectChanges();
  });

  it('debería crearse', () => {
    expect(component).toBeTruthy();
  });

  it('debería inicializar el formulario en ngOnInit', () => {
    expect(component.laboratorioForm).toBeTruthy();
    expect(component.laboratorioForm.valid).toBeFalse();
  });

  it('debería cargar laboratorios desde el servicio', () => {
    const laboratoriosMock: Laboratorio[] = [
      {
        id: 1,
        nombre: 'Laboratorio 1',
        region: 'Región A',
        comuna: 'Comuna A',
        direccion: 'Calle 123',
        tipoanalisis: 'Análisis A',
        jefe: jefeMock,
        analisis: analisisMock
      }
    ];

    laboratorioServiceSpy.getLaboratorios.and.returnValue(of(laboratoriosMock));

    component.cargarLaboratorios();

    expect(component.laboratorios.length).toBe(1);
    expect(component.laboratorios[0].nombre).toBe('Laboratorio 1');
  });

  it('debería agregar un laboratorio cuando el formulario es válido', () => {
    const nuevoLaboratorio: Laboratorio = {
      id: 2,
      nombre: 'Nuevo Laboratorio',
      region: 'Región A',
      comuna: 'Comuna A',
      direccion: 'Calle 123',
      tipoanalisis: 'Tipo A',
      jefe: jefeMock,
      analisis: analisisMock
    };

    laboratorioServiceSpy.createLaboratorio.and.returnValue(of(nuevoLaboratorio));

    component.laboratorioForm.setValue({
      nombre: 'Nuevo Laboratorio',
      region: 'Región A',
      comuna: 'Comuna A',
      direccion: 'Calle 123',
      tipoanalisis: 'Tipo A',
      jefe: jefeMock,
      analisis: analisisMock
    });

    component.guardarLaboratorio();

    expect(laboratorioServiceSpy.createLaboratorio).toHaveBeenCalledWith(jasmine.objectContaining({
      nombre: 'Nuevo Laboratorio'
    }));
    expect(component.laboratorios.length).toBe(1);
  });

  it('no debería agregar laboratorio si el formulario es inválido', () => {
    component.laboratorioForm.reset();
    component.guardarLaboratorio();

    expect(laboratorioServiceSpy.createLaboratorio).not.toHaveBeenCalled();
  });

  it('debería eliminar un laboratorio si el usuario confirma', fakeAsync(() => {
    spyOn(window, 'confirm').and.returnValue(true);

    const laboratorioMock: Laboratorio = {
      id: 1,
      nombre: 'Laboratorio 1',
      region: 'Región A',
      comuna: 'Comuna A',
      direccion: 'Calle 123',
      tipoanalisis: 'Análisis A',
      jefe: jefeMock,
      analisis: analisisMock
    };

    component.laboratorios = [laboratorioMock];
    laboratorioServiceSpy.deleteLaboratorio.and.returnValue(of(void 0));

    component.eliminarLaboratorio(1);
    tick();

    expect(laboratorioServiceSpy.deleteLaboratorio).toHaveBeenCalledWith(1);
    expect(component.laboratorios.length).toBe(0);
  }));

  it('no debería eliminar laboratorio si el usuario cancela', () => {
    spyOn(window, 'confirm').and.returnValue(false);

    const laboratorioMock: Laboratorio = {
      id: 1,
      nombre: 'Laboratorio 1',
      region: 'Región A',
      comuna: 'Comuna A',
      direccion: 'Calle 123',
      tipoanalisis: 'Análisis A',
      jefe: jefeMock,
      analisis: analisisMock
    };

    component.laboratorios = [laboratorioMock];

    component.eliminarLaboratorio(1);

    expect(component.laboratorios.length).toBe(1);
  });

  it('debería mostrar el nombre completo del jefe correctamente', () => {
    const laboratorioMock: Laboratorio = {
      id: 1,
      nombre: 'Laboratorio 1',
      region: 'Región A',
      comuna: 'Comuna A',
      direccion: 'Calle 123',
      tipoanalisis: 'Análisis A',
      jefe: jefeMock,
      analisis: analisisMock
    };

    expect(component.getNombreJefe(laboratorioMock)).toBe('Juan Pérez');
  });

  it('debería mostrar el nombre del análisis correctamente', () => {
    const laboratorioMock: Laboratorio = {
      id: 1,
      nombre: 'Laboratorio 1',
      region: 'Región A',
      comuna: 'Comuna A',
      direccion: 'Calle 123',
      tipoanalisis: 'Tipo A',
      jefe: jefeMock,
      analisis: analisisMock
    };

    expect(component.getNombreAnalisis(laboratorioMock)).toBe('Analisis A');
  });
});
