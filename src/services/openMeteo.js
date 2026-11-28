const FORECAST_BASE = 'https://api.open-meteo.com/v1/forecast';
const ELEVATION_BASE = 'https://api.open-meteo.com/v1/elevation';

export async function fetchPointEnvironment(latitud, longitud) {
  const params = `latitude=${encodeURIComponent(latitud)}&longitude=${encodeURIComponent(longitud)}`;
  const forecastUrl = `${FORECAST_BASE}?${params}&current=temperature_2m,relative_humidity_2m`;
  const elevationUrl = `${ELEVATION_BASE}?${params}`;

  let forecastRes;
  let elevationRes;
  try {
    [forecastRes, elevationRes] = await Promise.all([
      fetch(forecastUrl),
      fetch(elevationUrl),
    ]);
  } catch {
    throw new Error('No fue posible consultar el clima. Verifica tu conexión a internet.');
  }

  if (!forecastRes.ok) {
    throw new Error('No se pudo obtener la información del clima en este momento.');
  }
  if (!elevationRes.ok) {
    throw new Error('No se pudo obtener la elevación del terreno en este momento.');
  }

  const [forecastData, elevationData] = await Promise.all([
    forecastRes.json(),
    elevationRes.json(),
  ]);

  const temperatura_c = Number(forecastData?.current?.temperature_2m);
  const humedad_pct = Number(forecastData?.current?.relative_humidity_2m);
  const elevationRaw = Array.isArray(elevationData?.elevation)
    ? elevationData.elevation[0]
    : elevationData?.elevation;
  const elevation = Number(elevationRaw);

  if (!Number.isFinite(temperatura_c) || !Number.isFinite(humedad_pct) || !Number.isFinite(elevation)) {
    throw new Error('Los datos del clima llegaron incompletos. Intenta de nuevo.');
  }

  return { temperatura_c, humedad_pct, elevation };
}
