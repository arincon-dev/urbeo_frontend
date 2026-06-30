import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing'; // Añadido para dar soporte si usas <router-outlet>
import { HttpClientTestingModule } from '@angular/common/http/testing'; // Por si tu App carga servicios globales al arrancar
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        App,
        RouterTestingModule,
        HttpClientTestingModule
      ],
    }).compileComponents();
  });

  // Este es el único test verdaderamente importante aquí: comprueba que la App arranca sin romperse
  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });
});