import { useCallback, useContext, useEffect, useState } from 'react';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { AuthContext } from '../context/AuthContext.jsx';
import CampusMap from '../components/CampusMap.jsx';
import ReportForm from '../components/ReportForm.jsx';
import useLocationWeather from '../hooks/useLocationWeather.js';
import { createReporte, fetchReportes } from '../services/reportes.js';
import uaoBlanco from '../assets/uao-blanco.png';

export default function MapPage() {
  const { user, logout } = useContext(AuthContext);
  const [reportes, setReportes] = useState([]);
  const [loadingReportes, setLoadingReportes] = useState(true);
  const [loadError, setLoadError] = useState('');

  const {
    coords,
    weather,
    locating,
    loadingWeather,
    locationError,
    weatherError,
    locate,
    retryWeather,
  } = useLocationWeather();

  const loadReportes = useCallback(async () => {
    setLoadingReportes(true);
    setLoadError('');
    try {
      const rows = await fetchReportes();
      setReportes(rows);
    } catch (error) {
      setLoadError(error.message || 'No se pudieron cargar los reportes. Intenta de nuevo.');
    } finally {
      setLoadingReportes(false);
    }
  }, []);

  useEffect(() => {
    loadReportes();
  }, [loadReportes]);

  async function handleSubmitReport(payload) {
    const created = await createReporte({
      ...payload,
      user_id: user.id,
    });
    setReportes((prev) => [created, ...prev]);
    return created;
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar className="campus-toolbar">
          <IonTitle className="campus-title">
            <span className="campus-brand">
              <img src={uaoBlanco} alt="UAO" className="toolbar-logo" />
              <span>Reporte de hallazgos</span>
            </span>
          </IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={logout} color="light" fill="clear" size="small">
              Salir
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="campus-content">
        <div className="campus-shell">
          <div className="campus-card">
            <div className="map-toolbar" style={{ marginBottom: 12 }}>
              <div className="map-meta">
                <span className="map-count">
                  {loadingReportes
                    ? 'Cargando reportes…'
                    : `${reportes.length} ${reportes.length === 1 ? 'reporte' : 'reportes'} en el mapa`}
                </span>
                <span className="map-user">{user?.email}</span>
              </div>

              <div className="map-actions">
                <IonButton
                  size="small"
                  color="primary"
                  onClick={locate}
                  disabled={locating}
                >
                  {locating ? <IonSpinner name="dots" /> : 'Ubicarme'}
                </IonButton>
                <IonButton
                  size="small"
                  fill="outline"
                  color="secondary"
                  onClick={loadReportes}
                  disabled={loadingReportes}
                >
                  Recargar
                </IonButton>
              </div>
            </div>

            {loadError && (
              <div className="banner banner--error" style={{ marginBottom: 12 }}>
                <span>{loadError}</span>
                <IonButton size="small" fill="outline" color="danger" onClick={loadReportes}>
                  Reintentar
                </IonButton>
              </div>
            )}

            <CampusMap reportes={reportes} userCoords={coords} weather={weather} />
          </div>

          <ReportForm
            coords={coords}
            weather={weather}
            locating={locating}
            loadingWeather={loadingWeather}
            locationError={locationError}
            weatherError={weatherError}
            onLocate={locate}
            onRetryWeather={retryWeather}
            onSubmitReport={handleSubmitReport}
          />
        </div>
      </IonContent>
    </IonPage>
  );
}
