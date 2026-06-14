import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // No añadir headers a login, registro ni al mapa público
  const urlsSinAuth = ['/inicio/iniciar-sesion', '/inicio/registro'];
  const necesitaAuth = !urlsSinAuth.some(url => req.url.includes(url));

  if (necesitaAuth) {
    const correo = localStorage.getItem('passwordSesion') ? 
      JSON.parse(localStorage.getItem('usuarioSesion') || '{}').correo : '';
    const password = localStorage.getItem('passwordSesion') || '';

    if (correo && password) {
      req = req.clone({
        setHeaders: {
          'correo': correo,
          'password': password
        }
      });
    }
  }

  return next(req);
};