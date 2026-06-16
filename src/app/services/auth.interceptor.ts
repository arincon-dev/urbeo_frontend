import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // No añadir headers a endpoints públicos de inicio de sesión/registro/recuperación
  const urlsSinAuth = [
    '/inicio/iniciar-sesion',
    '/inicio/registro',
    '/inicio/recuperar-password/pregunta',
    '/inicio/recuperar-password'
  ];
  const necesitaAuth = !urlsSinAuth.some(url => req.url.includes(url));
  const requestYaIncluyeCredenciales =
    req.headers.has('correo') && req.headers.has('password');

  if (necesitaAuth && !requestYaIncluyeCredenciales) {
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