import { expect, test } from '@playwright/test';

// Suite de pruebas E2E para el flujo de login.
// La idea es usar este archivo como plantilla para otros formularios:
// 1) preparar estado inicial
// 2) mockear endpoint
// 3) interactuar con la UI
// 4) validar navegación/estado
test.describe('Login E2E', () => {
  // beforeEach: se ejecuta antes de cada test para arrancar siempre
  // desde la misma pantalla y evitar dependencias entre casos.
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  // Caso feliz: login correcto.
  // Este test valida tres cosas:
  // - que el frontend envía los datos esperados al backend
  // - que navega a /home
  // - que persiste usuarioSesion en localStorage
  test('debe iniciar sesion correctamente y persistir usuario en localStorage', async ({ page }) => {
    // Capturamos el payload para comprobar exactamente qué manda el formulario.
    let payloadRecibido: { correo?: string; password?: string } | undefined;

    // Mock del endpoint de login con respuesta 200.
    // Esto hace el test determinista (no depende de backend real ni base de datos).
    await page.route('**/inicio/iniciar-sesion', async (route) => {
      payloadRecibido = route.request().postDataJSON() as { correo?: string; password?: string };

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 7,
          dni: '12345678A',
          nombre: 'Usuario Prueba',
          correo: 'usuario@correo.com',
        }),
      });
    });

    // Interacción de usuario: rellena campos y envía formulario.
    await page.getByLabel(/Correo electr[oó]nico/i).fill('usuario@correo.com');
    await page.getByLabel(/Contrase(?:ñ|n)a/i).fill('123456');
    await page.getByRole('button', { name: 'Entrar' }).click();

    // Validamos cambio de ruta tras login correcto.
    await expect(page).toHaveURL(/\/home$/);

    // Validamos payload exacto enviado al backend.
    await expect
      .poll(() => payloadRecibido)
      .toEqual({ correo: 'usuario@correo.com', password: '123456' });

    // Validamos persistencia de sesión para navegación posterior.
    const usuarioSesion = await page.evaluate(() => localStorage.getItem('usuarioSesion'));
    expect(usuarioSesion).not.toBeNull();

    const usuarioParseado = JSON.parse(usuarioSesion as string) as {
      id: number;
      dni: string;
      nombre: string;
      correo: string;
    };

    expect(usuarioParseado.correo).toBe('usuario@correo.com');
    expect(usuarioParseado.id).toBe(7);
  });

  // Caso de error: credenciales inválidas.
  // Patrón reutilizable para cualquier test de error de formulario.
  test('debe mostrar error con credenciales incorrectas', async ({ page }) => {
    // Esperamos la respuesta HTTP para comprobar el status real del endpoint.
    const respuestaLoginPromise = page.waitForResponse((response) =>
      response.url().includes('/inicio/iniciar-sesion') && response.request().method() === 'POST'
    );

    // Mock de backend devolviendo error 400 con mensaje de negocio.
    await page.route('**/inicio/iniciar-sesion', async (route) => {
      await route.fulfill({
        status: 400,
        contentType: 'text/plain; charset=utf-8',
        body: 'Credenciales incorrectas. Intentalo de nuevo.',
      });
    });

    // Interacción de usuario con credenciales incorrectas.
    await page.getByLabel(/Correo electr[oó]nico/i).fill('jose@gmail.com');
    await page.getByLabel(/Contrase(?:ñ|n)a/i).fill('1234556');
    await page.getByRole('button', { name: 'Entrar' }).click();

    // Comprobamos que la API realmente falló.
    const respuestaLogin = await respuestaLoginPromise;
    expect(respuestaLogin.status()).toBe(400);

    // Comprobamos feedback visible para el usuario.
    await expect(page.locator('.error')).toBeVisible();
    await expect(page.locator('.error')).toContainText('Credenciales incorrectas. Inténtalo de nuevo.');

    // Comprobamos que no hay navegación ni sesión persistida en error.
    await expect(page).toHaveURL(/\/login$/);

    const usuarioSesion = await page.evaluate(() => localStorage.getItem('usuarioSesion'));
    expect(usuarioSesion).toBeNull();
  });

  // Caso de navegación simple: botón secundario "volver".
  // Útil como ejemplo para tests sin llamadas HTTP.
  test('debe volver al inicio', async ({ page }) => {
    await page.getByRole('button', { name: 'Volver al inicio' }).click();
    await expect(page).toHaveURL('/');
  });
});
