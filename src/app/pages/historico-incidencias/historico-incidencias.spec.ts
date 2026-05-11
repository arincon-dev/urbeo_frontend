import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HistoricoIncidencias } from './historico-incidencias';

describe('HistoricoIncidencias', () => {
  let component: HistoricoIncidencias;
  let fixture: ComponentFixture<HistoricoIncidencias>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HistoricoIncidencias],
    }).compileComponents();

    fixture = TestBed.createComponent(HistoricoIncidencias);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
