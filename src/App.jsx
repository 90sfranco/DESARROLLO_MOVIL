import { useContext } from 'react';
import { Navigate, Route } from 'react-router-dom';
import { IonApp, IonContent, IonPage, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { AuthContext, AuthProvider } from './context/AuthContext.jsx';
import AuthPage from './pages/AuthPage.jsx';
import MapPage from './pages/MapPage.jsx';
import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import 'leaflet/dist/leaflet.css';
import './theme/variables.css';
import './App.css';

setupIonicReact();

function AppRoutes() {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <IonPage>
        <IonContent className="ion-padding">Cargando sesión…</IonContent>
      </IonPage>
    );
  }

  return (
    <IonReactRouter>
      <IonRouterOutlet>
        <Route path="/auth" element={user ? <Navigate to="/mapa" replace /> : <AuthPage />} />
        <Route path="/mapa" element={user ? <MapPage /> : <Navigate to="/auth" replace />} />
        <Route path="*" element={<Navigate to={user ? '/mapa' : '/auth'} replace />} />
      </IonRouterOutlet>
    </IonReactRouter>
  );
}

export default function App() {
  return (
    <IonApp>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </IonApp>
  );
}
