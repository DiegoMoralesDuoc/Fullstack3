import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnalisisComponent } from './analisis';
import { FormBuilder } from '@angular/forms';
import { PLATFORM_ID } from '@angular/core';
import { AnalisisService } from '../../services/analisis.service';
import { JsonService } from '../../services/json.service';
import { of } from 'rxjs';
import { Analisis } from '../../models/analisis';

describe('AnalisisComponent', () => {
  let component: AnalisisComponent;
  let fixture: ComponentFixture<AnalisisComponent>;
  let analisisServiceSpy: jasmine.SpyObj<AnalisisService>;
  let jsonServiceSpy: jasmine.SpyObj<JsonService>;

  beforeEach(async () => {
    analisisServiceSpy = jasmine.createSpyObj('AnalisisService', [
      'getAnalisis',
      'createAnalisis',
      'deleteAnalisis'
    ]);

    jsonServiceSpy = jasmine.createSpyObj('JsonService', [
      'getRegionesYComunas'
    ]);

    // valores por defecto
    analisisServiceSpy.getAnalisis.and.returnValue(of([]));
    jsonServiceSpy.getRegionesYComunas.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      imports: [AnalisisComponent],
      providers: [
        FormBuilder,
        { provide: AnalisisService, useValue: analisisServiceSpy },
        { provide: JsonService, useValue: jsonServiceSpy },
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AnalisisComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    sessionStorage.clear();
    localStorage.clear();
  });

  it('debería crearse', () => {
    component.ngOnInit();
    expect(component).toBeTruthy();
  });

  it('debería inicializar el formulario en ngOnInit', () => {
    component.ngOnInit();

    expect(component.analisiForm).toBeTruthy();
    expect(component.analisiForm.valid).toBeFalse();
  });

  it('debería mostrar sección admin si el usuario tiene rol admin', () => {
    sessionStorage.setItem('currentUser', JSON.stringify({ rol: 'admin' }));

    component.ngOnInit();

    expect(component.showAdminSection).toBeTrue();
  });

  it('debería cargar análisis desde el servicio', () => {
    const analisisMock: Analisis[] = [
      {
        id: 1,
        nombre: 'Analisis 1',
        tipo: 'Tipo A',
        fechaCreacion: new Date()
      }
    ];

    analisisServiceSpy.getAnalisis.and.returnValue(of(analisisMock));

    component.ngOnInit();

    expect(component.analisis.length).toBe(1);
    expect(component.analisis[0].nombre).toBe('Analisis 1');
  });

  it('debería agregar un análisis cuando el formulario es válido', () => {
    const nuevoAnalisis: Analisis = {
      id: 1,
      nombre: 'Nuevo',
      tipo: 'Tipo B',
      fechaCreacion: new Date()
    };

    analisisServiceSpy.createAnalisis.and.returnValue(of(nuevoAnalisis));

    component.ngOnInit();

    component.analisiForm.setValue({
      nombre: 'Nuevo',
      tipo: 'Tipo B'
    });

    component.agregarAnalisi();

    expect(analisisServiceSpy.createAnalisis).toHaveBeenCalled();
    expect(component.analisis.length).toBe(1);
    expect(component.analisiForm.value.nombre).toBeNull();
  });

  it('no debería agregar análisis si el formulario es inválido', () => {
    component.ngOnInit();

    component.agregarAnalisi();

    expect(analisisServiceSpy.createAnalisis).not.toHaveBeenCalled();
  });

  it('debería eliminar un análisis si el usuario confirma', () => {
    spyOn(window, 'confirm').and.returnValue(true);

    component.ngOnInit();

    component.analisis = [
      { id: 1, nombre: 'A', tipo: 'B', fechaCreacion: new Date() }
    ];

    analisisServiceSpy.deleteAnalisis.and.returnValue(of(void 0));

    component.eliminarAnalisi(1);

    expect(analisisServiceSpy.deleteAnalisis).toHaveBeenCalledWith(1);
    expect(component.analisis.length).toBe(0);
  });

  it('no debería eliminar análisis si el usuario cancela', () => {
    spyOn(window, 'confirm').and.returnValue(false);

    component.ngOnInit();

    component.analisis = [
      { id: 1, nombre: 'A', tipo: 'B', fechaCreacion: new Date() }
    ];

    component.eliminarAnalisi(1);

    expect(component.analisis.length).toBe(1);
  });
});
