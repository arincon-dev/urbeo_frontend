import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing'; 
import { ModificarIncidenciaComponent } from './modificar-incidencia';
import { vi } from 'vitest'; // Importamos Vitest para poder hacer el simulacro (mock)

describe('ModificarIncidenciaComponent', () => {
  let component: ModificarIncidenciaComponent;
  let fixture: ComponentFixture<ModificarIncidenciaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ModificarIncidenciaComponent, 
        HttpClientTestingModule, 
        RouterTestingModule
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ModificarIncidenciaComponent);
    component = fixture.componentInstance;

    vi.spyOn(component as any, 'initMap').mockImplementation(() => {});

    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});