import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModificarIncidenciaComponent } from './modificar-incidencia';

describe('ModificarIncidencia', () => {
  let component: ModificarIncidenciaComponent;
  let fixture: ComponentFixture<ModificarIncidenciaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModificarIncidenciaComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ModificarIncidenciaComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});