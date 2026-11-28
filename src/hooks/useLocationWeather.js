import { useCallback, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import { fetchPointEnvironment } from '../services/openMeteo.js';

function formatLocationError(error) {
  const message = String(error?.message || '').toLowerCase();
  if (message.includes('denied') || message.includes('permission') || error?.code === 1) {
    return 'Permiso de ubicación denegado. Habilita el acceso al GPS e intenta de nuevo.';
  }
  if (message.includes('timeout') || error?.code === 3) {
    return 'Tiempo de espera agotado al obtener el GPS. Intenta de nuevo en un lugar despejado.';
  }
  return error?.message || 'No se pudo obtener la ubicación del dispositivo.';
}

export default function useLocationWeather() {
  const [coords, setCoords] = useState(null);
  const [weather, setWeather] = useState(null);
  const [locating, setLocating] = useState(false);
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [weatherError, setWeatherError] = useState('');
  const requestIdRef = useRef(0);

  const loadWeatherFor = useCallback(async (latitud, longitud, requestId) => {
    setLoadingWeather(true);
    setWeatherError('');
    try {
      const env = await fetchPointEnvironment(latitud, longitud);
      if (requestIdRef.current !== requestId) return null;
      setWeather(env);
      return env;
    } catch (error) {
      if (requestIdRef.current !== requestId) return null;
      setWeather(null);
      setWeatherError(error.message || 'No se pudo consultar el clima del punto.');
      return null;
    } finally {
      if (requestIdRef.current === requestId) {
        setLoadingWeather(false);
      }
    }
  }, []);

  const locate = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLocating(true);
    setLocationError('');
    setWeatherError('');

    try {
      if (Capacitor.isNativePlatform()) {
        const permission = await Geolocation.requestPermissions({ permissions: ['location'] });
        const status = permission.location || permission.coarseLocation;
        if (status !== 'granted') {
          throw new Error('Permiso de ubicación denegado.');
        }
      }

      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      });

      if (requestIdRef.current !== requestId) return null;

      const latitud = Number(position.coords.latitude);
      const longitud = Number(position.coords.longitude);
      if (!Number.isFinite(latitud) || !Number.isFinite(longitud)) {
        throw new Error('Las coordenadas recibidas no son válidas.');
      }

      const nextCoords = {
        latitud,
        longitud,
        accuracy: Number.isFinite(position.coords.accuracy) ? position.coords.accuracy : null,
      };
      setCoords(nextCoords);
      setWeather(null);
      setLocating(false);

      // Reconsulta clima y elevación para cada nueva ubicación capturada
      await loadWeatherFor(latitud, longitud, requestId);
      return nextCoords;
    } catch (error) {
      if (requestIdRef.current !== requestId) return null;
      setLocating(false);
      setLocationError(formatLocationError(error));
      return null;
    }
  }, [loadWeatherFor]);

  const retryWeather = useCallback(async () => {
    if (!coords) return null;
    const requestId = ++requestIdRef.current;
    return loadWeatherFor(coords.latitud, coords.longitud, requestId);
  }, [coords, loadWeatherFor]);

  const resetLocationWeather = useCallback(() => {
    requestIdRef.current += 1;
    setCoords(null);
    setWeather(null);
    setLocating(false);
    setLoadingWeather(false);
    setLocationError('');
    setWeatherError('');
  }, []);

  return {
    coords,
    weather,
    locating,
    loadingWeather,
    locationError,
    weatherError,
    locate,
    retryWeather,
    resetLocationWeather,
  };
}
