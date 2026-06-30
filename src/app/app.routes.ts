// Importamos el tipo Routes de Angular, que define cómo se relacionan
// las URLs con los componentes (páginas) de la aplicación
import { Routes } from '@angular/router';

// Importamos los tres componentes que acabamos de crear
import { InicioComponent } from './pages/inicio/inicio';
import { RegistroComponent } from './pages/registro/registro';
import { LoginComponent } from './pages/login/login';
import { HomeCiudadanoComponent } from './pages/home-ciudadano/home-ciudadano';
import { PerfilCiudadanoComponent } from './pages/perfil-ciudadano/perfil-ciudadano';
import { CrearIncidenciaComponent } from "./pages/crear-incidencia/crear-incidencia";
import { HistoricoIncidenciasComponent } from "./pages/historico-incidencias/historico-incidencias";
import { HomeAdminComponent } from './pages/home-admin/home-admin';
import { CrearAdminComponent } from './pages/crear-admin/crear-admin';
import { PerfilAdminComponent } from './pages/perfil-admin/perfil-admin';
import { VerUsuariosComponent } from './pages/ver-usuarios/ver-usuarios';
import { DetalleIncidenciaComponent } from './pages/detalle-incidencia/detalle-incidencia';
import { ModificarIncidenciaComponent } from './pages/modificar-incidencia/modificar-incidencia';
import { MapaIncidenciasComponent } from './maps/mapa-incidencias/mapa-incidencias';
import { RecuperarPasswordComponent } from './pages/recuperar-password/recuperar-password';

// Este array define las rutas de la aplicación
// Cada objeto es una ruta: { path: 'url', component: ComponenteQueSeMustra }
export const routes: Routes = [
  // Ruta raíz: cuando entras a http://localhost:4200/ te muestra el inicio
  { path: '', component: InicioComponent },

  // Ruta registro: http://localhost:4200/registro
  { path: 'registro', component: RegistroComponent },

  // Ruta login: http://localhost:4200/login
  { path: 'login', component: LoginComponent },

  // Ruta recuperar password: http://localhost:4200/recuperar-password
  { path: 'recuperar-password', component: RecuperarPasswordComponent },

  { path: 'home', component: HomeCiudadanoComponent },

  { path: 'perfil', component: PerfilCiudadanoComponent },

  { path: 'crear-incidencia', component: CrearIncidenciaComponent },

  { path: 'historico-incidencias', component: HistoricoIncidenciasComponent },

  { path: 'detalle-incidencia/:id', component: DetalleIncidenciaComponent },

  {path: 'modificar-incidencia/:id', component: ModificarIncidenciaComponent},

  { path: 'home-admin', component: HomeAdminComponent },

  { path: 'crear-admin', component: CrearAdminComponent },

  { path: 'perfil-admin', component: PerfilAdminComponent },

  { path: 'ver-usuarios', component: VerUsuariosComponent },

  { path: 'mapa', component: MapaIncidenciasComponent },

  // Ruta comodín: si alguien escribe una URL que no existe,
  // lo redirigimos al inicio en lugar de mostrar una página en blanco
  // { path: '**', redirectTo: '' } //comentado hasta crear todas las rutas

];