/* istanbul ignore file */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Herramientas } from './herramientas';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { HttpClientModule } from '@angular/common/http';


describe('Herramientas', () => {
  let component: Herramientas;
  let fixture: ComponentFixture<Herramientas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        Herramientas,
        HttpClientTestingModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Herramientas);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});