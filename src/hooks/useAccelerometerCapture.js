import { useCallback, useEffect, useRef, useState } from 'react';
import { Motion } from '@capacitor/motion';

const CAPTURE_DURATION_MS = 3000;
const TICK_MS = 100;

function extractSample(event) {
  const linear = event?.acceleration;
  const withGravity = event?.accelerationIncludingGravity;
  const source = linear && [linear.x, linear.y, linear.z].every(Number.isFinite)
    ? linear
    : withGravity && [withGravity.x, withGravity.y, withGravity.z].every(Number.isFinite)
      ? withGravity
      : null;

  if (!source) return null;
  return {
    x: Number(source.x.toFixed(3)),
    y: Number(source.y.toFixed(3)),
    z: Number(source.z.toFixed(3)),
  };
}

export default function useAccelerometerCapture() {
  const [capturing, setCapturing] = useState(false);
  const [remainingMs, setRemainingMs] = useState(0);
  const [liveReading, setLiveReading] = useState(null);
  const [capturedSample, setCapturedSample] = useState(null);
  const [error, setError] = useState('');

  const listenerRef = useRef(null);
  const intervalRef = useRef(null);
  const timeoutRef = useRef(null);
  const lastValidRef = useRef(null);
  const sessionRef = useRef(0);

  const cleanup = useCallback(() => {
    clearInterval(intervalRef.current);
    clearTimeout(timeoutRef.current);
    intervalRef.current = null;
    timeoutRef.current = null;

    if (listenerRef.current) {
      const pending = listenerRef.current;
      listenerRef.current = null;
      Promise.resolve(pending).then((handle) => handle?.remove?.()).catch(() => {});
    }
  }, []);

  useEffect(() => {
    return () => {
      sessionRef.current += 1;
      cleanup();
    };
  }, [cleanup]);

  const startCapture = useCallback(async () => {
    const sessionId = ++sessionRef.current;
    cleanup();
    lastValidRef.current = null;
    setError('');
    setLiveReading(null);
    setCapturedSample(null);

    try {
      if (typeof window.DeviceMotionEvent?.requestPermission === 'function') {
        const permission = await window.DeviceMotionEvent.requestPermission();
        if (permission !== 'granted') {
          throw new Error('Permiso del acelerómetro denegado.');
        }
      }

      if (sessionRef.current !== sessionId) return;

      setCapturing(true);
      setRemainingMs(CAPTURE_DURATION_MS);

      const pendingListener = Motion.addListener('accel', (event) => {
        if (sessionRef.current !== sessionId) return;
        const sample = extractSample(event);
        if (!sample) return;
        lastValidRef.current = sample;
        setLiveReading(sample);
      });
      listenerRef.current = pendingListener;

      const startedAt = Date.now();
      intervalRef.current = setInterval(() => {
        if (sessionRef.current !== sessionId) return;
        const elapsed = Date.now() - startedAt;
        setRemainingMs(Math.max(0, CAPTURE_DURATION_MS - elapsed));
      }, TICK_MS);

      timeoutRef.current = setTimeout(() => {
        if (sessionRef.current !== sessionId) return;
        cleanup();
        setCapturing(false);
        setRemainingMs(0);

        if (lastValidRef.current) {
          setCapturedSample(lastValidRef.current);
        } else {
          setError('No se recibieron lecturas del acelerómetro en 3 segundos. Prueba moviendo el dispositivo e intenta de nuevo.');
        }
      }, CAPTURE_DURATION_MS);

      await pendingListener;
      if (sessionRef.current !== sessionId) {
        cleanup();
      }
    } catch (err) {
      if (sessionRef.current !== sessionId) return;
      cleanup();
      setCapturing(false);
      setRemainingMs(0);
      setError(err?.message || 'No se pudo iniciar la lectura del acelerómetro.');
    }
  }, [cleanup]);

  const resetCapture = useCallback(() => {
    sessionRef.current += 1;
    cleanup();
    lastValidRef.current = null;
    setCapturing(false);
    setRemainingMs(0);
    setLiveReading(null);
    setCapturedSample(null);
    setError('');
  }, [cleanup]);

  return {
    capturing,
    remainingMs,
    liveReading,
    capturedSample,
    error,
    startCapture,
    resetCapture,
  };
}
