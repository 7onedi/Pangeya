import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { TextInput } from '../components/forms';

const errorText = (status) => {
  if (status === 401) return 'Невірний пароль';
  if (status === 429) return 'Забагато спроб. Спробуйте пізніше';
  return 'Помилка сервера. Спробуйте ще раз';
};

export default function LoginPage() {
  const { status, login } = useAuth();
  const location = useLocation();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (status === 'in') return <Navigate to={location.state?.from?.pathname || '/admin'} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await login(password);
      if (!res.ok) setError(errorText(res.status));
    } catch {
      setError('Немає зв’язку з сервером');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="adm-login">
      <form className="adm-login-card" onSubmit={handleSubmit}>
        <h1>Вхід в адмінку</h1>
        <TextInput
          label="Пароль"
          type="password"
          autoComplete="current-password"
          autoFocus
          value={password}
          onChange={setPassword}
        />
        {error && (
          <p className="adm-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" disabled={submitting || !password}>
          Увійти
        </button>
      </form>
    </div>
  );
}
