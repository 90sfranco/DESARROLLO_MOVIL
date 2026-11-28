import { useState } from 'react';
import { IonButton, IonSpinner } from '@ionic/react';
import { CATEGORIAS } from '../services/reportes.js';
import useAccelerometerCapture from '../hooks/useAccelerometerCapture.js';

export default function ReportForm({
  coords,
  weather,
  locating,
  loadingWeather,
  locationError,
  weatherError,
  onLocate,
  onRetryWeather,
  onSubmitReport,
}) {
  const [categoria, setCategoria] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');

  const {
    capturing,
    remainingMs,
    liveReading,
    capturedSample,
    error: accelError,
    startCapture,
    resetCapture,
  } = useAccelerometerCapture();

  const step1Done = Boolean(coords && weather);
  const step2Done = Boolean(capturedSample);
  const step3Done = Boolean(categoria && descripcion.trim().length > 0);
  const canSave = step1Done && step2Done && step3Done && !saving && !capturing;

  const progressPct = capturing ? Math.min(100, ((3000 - remainingMs) / 3000) * 100) : 0;
  const shownReading = capturing ? liveReading : capturedSample;

  async function handleSave(event) {
    event?.preventDefault?.();
    if (!canSave) return;

    setSaving(true);
    setSaveError('');
    setSaveSuccess('');

    try {
      await onSubmitReport({
        categoria,
        descripcion: descripcion.trim(),
        latitud: coords.latitud,
        longitud: coords.longitud,
        accel_x: capturedSample.x,
        accel_y: capturedSample.y,
        accel_z: capturedSample.z,
        elevation: weather.elevation,
        temperatura_c: weather.temperatura_c,
        humedad_pct: weather.humedad_pct,
      });

      setSaveSuccess('Reporte guardado y agregado al mapa.');
      setCategoria('');
      setDescripcion('');
      resetCapture();
    } catch (error) {
      setSaveError(error.message || 'No se pudo guardar el reporte.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="campus-card" onSubmit={handleSave}>
      <div className="step-header" style={{ marginBottom: 12 }}>
        <h2 className="step-title" style={{ fontSize: '1.08rem' }}>Crear reporte del campus</h2>
        <span className="helper-text">Completa los 3 pasos para guardar</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* Paso 1: Ubicación y clima */}
        <div className="step-card">
          <div className="step-header">
            <div className="step-title-wrap">
              <span className={`step-num ${step1Done ? 'is-done' : ''}`}>1</span>
              <h3 className="step-title">Capturar ubicación y clima</h3>
            </div>
            <span className={`step-status ${step1Done ? 'is-done' : ''}`}>
              {step1Done ? 'Listo' : 'Pendiente'}
            </span>
          </div>

          <p className="helper-text">
            Usa el botón <strong>Ubicarme</strong> para registrar tus coordenadas, clima y elevación del punto.
          </p>

          <div>
            <IonButton
              type="button"
              size="small"
              color="primary"
              onClick={onLocate}
              disabled={locating || loadingWeather}
            >
              {locating ? 'Obteniendo GPS…' : coords ? 'Actualizar ubicación' : 'Ubicarme'}
            </IonButton>
          </div>

          {locationError && (
            <div className="banner banner--error">
              <span>{locationError}</span>
              <IonButton type="button" size="small" fill="outline" color="danger" onClick={onLocate}>
                Reintentar
              </IonButton>
            </div>
          )}

          {coords && (
            <div className="metrics-grid">
              <div className="metric-box">
                <span className="metric-label">Latitud</span>
                <span className="metric-value">{coords.latitud.toFixed(5)}</span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Longitud</span>
                <span className="metric-value">{coords.longitud.toFixed(5)}</span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Temperatura</span>
                <span className="metric-value">
                  {loadingWeather ? '…' : weather ? `${weather.temperatura_c} °C` : '—'}
                </span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Humedad</span>
                <span className="metric-value">
                  {loadingWeather ? '…' : weather ? `${weather.humedad_pct} %` : '—'}
                </span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Elevación</span>
                <span className="metric-value">
                  {loadingWeather ? '…' : weather ? `${Math.round(weather.elevation)} m` : '—'}
                </span>
              </div>
            </div>
          )}

          {weatherError && (
            <div className="banner banner--error">
              <span>{weatherError}</span>
              <IonButton type="button" size="small" fill="outline" color="danger" onClick={onRetryWeather}>
                Reintentar clima
              </IonButton>
            </div>
          )}
        </div>

        {/* Paso 2: Acelerómetro 3 segundos */}
        <div className="step-card">
          <div className="step-header">
            <div className="step-title-wrap">
              <span className={`step-num ${step2Done ? 'is-done' : ''}`}>2</span>
              <h3 className="step-title">Medir el movimiento (3 s)</h3>
            </div>
            <span className={`step-status ${step2Done ? 'is-done' : ''}`}>
              {capturing ? `${(remainingMs / 1000).toFixed(1)} s` : step2Done ? 'Listo' : 'Pendiente'}
            </span>
          </div>

          <p className="helper-text">
            Mueve el teléfono durante 3 segundos para registrar la última muestra válida del acelerómetro.
          </p>

          <div>
            <IonButton
              type="button"
              size="small"
              color="primary"
              onClick={startCapture}
              disabled={capturing}
            >
              {capturing ? 'Capturando movimiento…' : capturedSample ? 'Volver a capturar' : 'Capturar movimiento'}
            </IonButton>
          </div>

          {capturing && (
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          )}

          {shownReading && (
            <div className="metrics-grid">
              <div className="metric-box">
                <span className="metric-label">Eje X</span>
                <span className="metric-value">{shownReading.x}</span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Eje Y</span>
                <span className="metric-value">{shownReading.y}</span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Eje Z</span>
                <span className="metric-value">{shownReading.z}</span>
              </div>
            </div>
          )}

          {accelError && (
            <div className="banner banner--error">
              <span>{accelError}</span>
              <IonButton type="button" size="small" fill="outline" color="danger" onClick={startCapture}>
                Reintentar
              </IonButton>
            </div>
          )}
        </div>

        {/* Paso 3: Categoría y descripción */}
        <div className="step-card">
          <div className="step-header">
            <div className="step-title-wrap">
              <span className={`step-num ${step3Done ? 'is-done' : ''}`}>3</span>
              <h3 className="step-title">Describir el hallazgo</h3>
            </div>
            <span className={`step-status ${step3Done ? 'is-done' : ''}`}>
              {step3Done ? 'Listo' : 'Pendiente'}
            </span>
          </div>

          <div className="category-row">
            {CATEGORIAS.map((item) => (
              <button
                key={item}
                type="button"
                className={`category-pill ${categoria === item ? 'is-selected' : ''}`}
                onClick={() => setCategoria(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="field-group" style={{ marginBottom: 0 }}>
            <label className="field-label" htmlFor="report-description">
              Descripción breve
            </label>
            <textarea
              id="report-description"
              className="field-textarea"
              placeholder="Ej. Luminaria apagada frente al bloque B o sendero con rama caída"
              value={descripcion}
              onChange={(event) => setDescripcion(event.target.value)}
              maxLength={280}
            />
          </div>
        </div>

        {saveError && (
          <div className="banner banner--error">
            <span>{saveError}</span>
            <IonButton type="button" size="small" fill="outline" color="danger" onClick={handleSave} disabled={!canSave}>
              Reintentar guardado
            </IonButton>
          </div>
        )}

        {saveSuccess && (
          <div className="banner banner--success">
            <span>{saveSuccess}</span>
          </div>
        )}

        <IonButton type="submit" expand="block" color="primary" disabled={!canSave}>
          {saving ? <IonSpinner name="crescent" /> : 'Guardar reporte'}
        </IonButton>
      </div>
    </form>
  );
}
