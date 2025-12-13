/* istanbul ignore file */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { HttpClientModule } from '@angular/common/http';
import { Soporte } from './soporte';

describe('Soporte', () => {
  let component: Soporte;
  let fixture: ComponentFixture<Soporte>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Soporte]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Soporte);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
