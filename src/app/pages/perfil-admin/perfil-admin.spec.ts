import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing'; 
import { PerfilAdminComponent } from './perfil-admin';

describe('PerfilAdminComponent', () => {
  let component: PerfilAdminComponent;
  let fixture: ComponentFixture<PerfilAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        PerfilAdminComponent, 
        HttpClientTestingModule, 
        RouterTestingModule
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PerfilAdminComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});