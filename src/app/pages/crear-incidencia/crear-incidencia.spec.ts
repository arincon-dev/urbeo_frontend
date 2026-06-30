import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing'; 
import { CrearIncidenciaComponent } from './crear-incidencia';
import { vi } from 'vitest'; // Importamos Vitest para poder hacer el simulacro (mock)

describe('CrearIncidenciaComponent', () => {
  let component: CrearIncidenciaComponent;
  let fixture: ComponentFixture<CrearIncidenciaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CrearIncidenciaComponent, 
        HttpClientTestingModule, 
        RouterTestingModule
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CrearIncidenciaComponent);
    component = fixture.componentInstance;

    vi.spyOn(component as any, 'initMap').mockImplementation(() => {});

    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});