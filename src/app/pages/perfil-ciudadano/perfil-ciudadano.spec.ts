import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PerfilCiudadano } from './perfil-ciudadano';

describe('PerfilCiudadano', () => {
  let component: PerfilCiudadano;
  let fixture: ComponentFixture<PerfilCiudadano>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PerfilCiudadano],
    }).compileComponents();

    fixture = TestBed.createComponent(PerfilCiudadano);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
