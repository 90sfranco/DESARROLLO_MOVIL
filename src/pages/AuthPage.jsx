import { useContext, useState } from 'react';
import { IonButton, IonContent, IonPage, IonSpinner } from '@ionic/react';
import { AuthContext } from '../context/AuthContext.jsx';
import uaoLogo from '../assets/uao-color.png';

export default function AuthPage() {
  const { login, register, configError } = useContext(AuthContext);
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setInfo('');

    if (!email.trim() || !password) {
      setError('Ingresa tu correo y contraseña.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        const data = await register(email, password);
        if (!data?.session) {
          setInfo('Cuenta creada con éxito. Revisa tu correo para confirmarla y luego inicia sesión.');
          setMode('login');
        }
      }
    } catch (err) {
      setError(err.message || 'No se pudo autenticar.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <IonPage>
      <IonContent fullscreen>
        <div className="auth-shell">
          <div className="auth-card">
            <div className="auth-header">
              <img src={uaoLogo} alt="Universidad Autónoma de Occidente" className="auth-logo" />
            </div>
            <h1 className="auth-title">Reportes del campus</h1>

            {configError && (
              <div className="banner banner--error" style={{ marginBottom: 14 }}>
                <span>{configError}</span>
              </div>
            )}

            <div className="auth-tabs">
              <button
                type="button"
                className={`auth-tab ${mode === 'login' ? 'is-active' : ''}`}
                onClick={() => { setMode('login'); setError(''); setInfo(''); }}
              >
                Iniciar sesión
              </button>
              <button
                type="button"
                className={`auth-tab ${mode === 'register' ? 'is-active' : ''}`}
                onClick={() => { setMode('register'); setError(''); setInfo(''); }}
              >
                Crear cuenta
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="field-group">
                <label className="field-label" htmlFor="auth-email">Correo electrónico</label>
                <input
                  id="auth-email"
                  type="email"
                  className="field-input"
                  placeholder="estudiante@uao.edu.co"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="auth-password">Contraseña</label>
                <input
                  id="auth-password"
                  type="password"
                  className="field-input"
                  placeholder="Mínimo 6 caracteres"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  minLength={6}
                  required
                />
              </div>

              {error && (
                <div className="banner banner--error" style={{ marginBottom: 12 }}>
                  <span>{error}</span>
                </div>
              )}

              {info && (
                <div className="banner banner--info" style={{ marginBottom: 12 }}>
                  <span>{info}</span>
                </div>
              )}

              <IonButton
                type="submit"
                expand="block"
                color="primary"
                disabled={submitting || Boolean(configError)}
              >
                {submitting
                  ? <IonSpinner name="crescent" />
                  : mode === 'login' ? 'Ingresar al mapa' : 'Registrarme'}
              </IonButton>
            </form>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
}
