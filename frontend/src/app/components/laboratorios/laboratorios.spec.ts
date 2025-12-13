import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Laboratorios } from './laboratorios';
import { FormBuilder } from '@angular/forms';
import { JsonService } from '../../services/json.service';
import { LaboratorioService } from '../../services/laboratorios.service';
import { UsuarioService } from '../../services/usuarios.service';
import { of } from 'rxjs';
import { Laboratorio } from '../../models/laboratorio';
import { Usuario } from '../../models/usuario';

describe('Laboratorios Component', () => {
  let component: Laboratorios;
  let fixture: ComponentFixture<Laboratorios>;
  let laboratorioServiceSpy: jasmine.SpyObj<LaboratorioService>;
  let usuarioServiceSpy: jasmine.SpyObj<UsuarioService>;
  let jsonServiceSpy: jasmine.SpyObj<JsonService>;

  const jefeMock: Usuario = {
    nombre: 'Juan',
    apellidos: 'Pérez',
    correo: 'juan@lab.cl',
    password: '123456',
    rol: 'Jefatura'
  };

  beforeEach(async () => {
    laboratorioServiceSpy = jasmine.createSpyObj('LaboratorioService', [
      'getLaboratorios',
      'createLaboratorio',
      'deleteLaboratorio'
    ]);

    usuarioServiceSpy = jasmine.createSpyObj('UsuarioService', ['getUsuarios']);
    jsonServiceSpy = jasmine.createSpyObj('JsonService', ['getRegionesYComunas']);

    await TestBed.configureTestingModule({
      imports: [Laboratorios],
      providers: [
        FormBuilder,
        { provide: LaboratorioService, useValue: laboratorioServiceSpy },
        { provide: UsuarioService, useValue: usuarioServiceSpy },
        { provide: JsonService, useValue: jsonServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Laboratorios);
    component = fixture.componentInstance;
  });

  it('debería crearse', () => {
    expect(component).toBeTruthy();
  });

  it('debería inicializar el formulario en ngOnInit', () => {
    jsonServiceSpy.getRegionesYComunas.and.returnValue(of([]));
    laboratorioServiceSpy.getLaboratorios.and.returnValue(of([]));
    usuarioServiceSpy.getUsuarios.and.returnValue(of([]));

    component.ngOnInit();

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
        jefe: jefeMock
      }
    ];

    laboratorioServiceSpy.getLaboratorios.and.returnValue(of(laboratoriosMock));
    jsonServiceSpy.getRegionesYComunas.and.returnValue(of([]));
    usuarioServiceSpy.getUsuarios.and.returnValue(of([]));

    component.ngOnInit();

    expect(component.laboratorios.length).toBe(1);
    expect(component.laboratorios[0].nombre).toBe('Laboratorio 1');
  });

  it('debería agregar un laboratorio cuando el formulario es válido', () => {
    const nuevoLaboratorio: Laboratorio = {
      id: 1,
      nombre: 'Nuevo Laboratorio',
      region: 'Región A',
      comuna: 'Comuna A',
      direccion: 'Calle 123',
      tipoanalisis: 'Tipo A',
      jefe: jefeMock
    };

    laboratorioServiceSpy.createLaboratorio.and.returnValue(of(nuevoLaboratorio));
    jsonServiceSpy.getRegionesYComunas.and.returnValue(of([]));
    usuarioServiceSpy.getUsuarios.and.returnValue(of([]));

    component.ngOnInit();
    component.laboratorioForm.setValue({
      nombre: 'Nuevo Laboratorio',
      region: 'Región A',
      comuna: 'Comuna A',
      direccion: 'Calle 123',
      tipoanalisis: 'Tipo A',
      jefe: jefeMock
    });

    component.agregarLaboratorio();

    expect(laboratorioServiceSpy.createLaboratorio).toHaveBeenCalled();
    expect(component.laboratorios.length).toBe(1);
    expect(component.laboratorioForm.value.nombre).toBeNull();
  });

  it('no debería agregar laboratorio si el formulario es inválido', () => {
    laboratorioServiceSpy.createLaboratorio.and.stub();
    jsonServiceSpy.getRegionesYComunas.and.returnValue(of([]));
    usuarioServiceSpy.getUsuarios.and.returnValue(of([]));
    laboratorioServiceSpy.getLaboratorios.and.returnValue(of([]));

    component.ngOnInit();
    component.agregarLaboratorio();

    expect(laboratorioServiceSpy.createLaboratorio).not.toHaveBeenCalled();
  });

  it('debería eliminar un laboratorio si el usuario confirma', () => {
    spyOn(window, 'confirm').and.returnValue(true);

    const laboratorioMock: Laboratorio = {
      id: 1,
      nombre: 'Laboratorio 1',
      region: 'Región A',
      comuna: 'Comuna A',
      direccion: 'Calle 123',
      tipoanalisis: 'Análisis A',
      jefe: jefeMock
    };

    component.laboratorios = [laboratorioMock];
    laboratorioServiceSpy.deleteLaboratorio.and.returnValue(of());

    component.eliminarLaboratorio(1);

    expect(laboratorioServiceSpy.deleteLaboratorio).toHaveBeenCalledWith(1);
    expect(component.laboratorios.length).toBe(0);
  });

  it('no debería eliminar laboratorio si el usuario cancela', () => {
    spyOn(window, 'confirm').and.returnValue(false);

    const laboratorioMock: Laboratorio = {
      id: 1,
      nombre: 'Laboratorio 1',
      region: 'Región A',
      comuna: 'Comuna A',
      direccion: 'Calle 123',
      tipoanalisis: 'Análisis A',
      jefe: jefeMock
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
      jefe: jefeMock
    };

    expect(component.getNombreJefe(laboratorioMock)).toBe('Juan Pérez');
  });
});
