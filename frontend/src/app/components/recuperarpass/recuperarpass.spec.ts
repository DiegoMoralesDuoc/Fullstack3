import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RecuperarPass } from './recuperarpass';
import { Router } from '@angular/router';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import Swal from 'sweetalert2';
import { environment } from '../../../environments/environment';

describe('RecuperarPass Component', () => {
  let component: RecuperarPass;
  let fixture: ComponentFixture<RecuperarPass>;
  let routerSpy: jasmine.SpyObj<Router>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [RecuperarPass, HttpClientTestingModule],
      providers: [
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RecuperarPass);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debería crearse', () => {
    expect(component).toBeTruthy();
  });

  it('debería navegar a login cuando se llama goToLogin()', () => {
    component.goToLogin();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('debería mostrar alerta de éxito al recuperar la contraseña', () => {
    spyOn(Swal, 'fire').and.returnValue(Promise.resolve<any>({}));

    component.email = 'test@test.com';
    component.recuperar();

    const req = httpMock.expectOne(`${environment.apiUrl}/usuarios/recuperar`);
    expect(req.request.method).toBe('POST');
    req.flush({});

    expect(Swal.fire).toHaveBeenCalledWith(jasmine.objectContaining({
      icon: 'success',
      title: 'Correo enviado'
    }));
  });

  it('debería mostrar alerta de error si el correo no está registrado', () => {
    spyOn(Swal, 'fire').and.returnValue(Promise.resolve<any>({}));

    component.email = 'noexiste@test.com';
    component.recuperar();

    const req = httpMock.expectOne(`${environment.apiUrl}/usuarios/recuperar`);
    expect(req.request.method).toBe('POST');
    req.flush({}, { status: 400, statusText: 'Bad Request' });

    expect(Swal.fire).toHaveBeenCalledWith(jasmine.objectContaining({
      icon: 'error',
      title: 'Correo no registrado'
    }));
  });
});
