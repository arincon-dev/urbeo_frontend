import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing'; 
import { PerfilCiudadanoComponent } from './perfil-ciudadano';

describe('PerfilCiudadanoComponent', () => {
  let component: PerfilCiudadanoComponent;
  let fixture: ComponentFixture<PerfilCiudadanoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        PerfilCiudadanoComponent, 
        HttpClientTestingModule, 
        RouterTestingModule
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PerfilCiudadanoComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});