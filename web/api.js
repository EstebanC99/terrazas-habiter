// Cliente del backend (Apps Script). Único lugar con la URL de la API.
const Api = (() => {
  // URL de la aplicación web de Apps Script (termina en /exec).
  // Al redesplegar con "Nueva versión" la URL no cambia; no editarla salvo que
  // Esteban cree un despliegue nuevo.
  const URL_API = 'https://script.google.com/macros/s/AKfycbxYerzWla6ulvZ2nM4xtliNd0ii2IeqstphY4wUp7HvxC4zZ9ldi8T93H-DYJ7pm60W/exec';
  const ESPERA_MS = 20000;

  // En local se usa la API simulada, salvo que se abra con ?api=real para
  // probar contra el backend desplegado. Publicado, siempre va al backend real.
  const esLocal = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const forzarReal = new URLSearchParams(location.search).get('api') === 'real';
  if (esLocal && !forzarReal) return { ...MockApi, esDePrueba: true };

  async function pedir(url, opciones) {
    if (!URL_API) throw new Error('Falta configurar la URL de la API');
    const control = new AbortController();
    const reloj = setTimeout(() => control.abort(), ESPERA_MS);
    try {
      const respuesta = await fetch(url, { ...opciones, signal: control.signal });
      if (!respuesta.ok) throw new Error('HTTP ' + respuesta.status);
      return await respuesta.json();
    } finally {
      clearTimeout(reloj);
    }
  }

  // text/plain evita el preflight de CORS, que Apps Script no maneja.
  const enviar = (cuerpo) => pedir(URL_API, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify(cuerpo),
  });

  return {
    esDePrueba: false,
    listar: (desde, hasta) => pedir(`${URL_API}?${new URLSearchParams({ action: 'listar', desde, hasta })}`),
    reservar: (datos) => enviar({ action: 'reservar', ...datos }),
    cancelar: (datos) => enviar({ action: 'cancelar', ...datos }),
    configuracion: () => pedir(`${URL_API}?${new URLSearchParams({ action: 'configuracion' })}`),
  };
})();
