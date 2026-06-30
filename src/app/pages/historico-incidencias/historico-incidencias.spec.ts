import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing'; 
import { HistoricoIncidenciasComponent } from './historico-incidencias';

describe('HistoricoIncidenciasComponent', () => {
  let component: HistoricoIncidenciasComponent;
  let fixture: ComponentFixture<HistoricoIncidenciasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        HistoricoIncidenciasComponent, 
        HttpClientTestingModule, 
        RouterTestingModule
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HistoricoIncidenciasComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});