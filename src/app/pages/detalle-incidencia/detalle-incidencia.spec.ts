import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetalleIncidenciaComponent } from './detalle-incidencia';

describe('DetalleIncidencia', () => {
  let component: DetalleIncidenciaComponent;
  let fixture: ComponentFixture<DetalleIncidenciaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetalleIncidenciaComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DetalleIncidenciaComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});