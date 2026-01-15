'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import styles from './page.module.scss';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem('usuario', JSON.stringify(data.usuario));
        alert(`¡Bienvenido ${data.usuario.nombre}!`);
        router.push('/income');
      } else {
        alert(data.error || 'Error al iniciar sesión');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error al iniciar sesión');
    }
  };

  return (
    <div className={styles.login}>
      <div className={styles['login-container']}>
        <h1 className={styles['login-logo']}>Abrey</h1>
        <p className={styles['login-subtitle']}>Iniciá sesión</p>

        <form className={styles['login-form']} onSubmit={handleSubmit}>
          <div className={styles['login-field']}>
            <label className={styles['login-label']}>Email</label>
            <input
              type="email"
              className={styles['login-input']}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              required
            />
          </div>

          <div className={styles['login-field']}>
            <label className={styles['login-label']}>Contraseña</label>
            <div className={styles['login-password-container']}>
              <input
                type={showPassword ? 'text' : 'password'}
                className={styles['login-input']}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                className={styles['login-password-toggle']}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff size={20} strokeWidth={2} />
                ) : (
                  <Eye size={20} strokeWidth={2} />
                )}
              </button>
            </div>
          </div>

          <button type="submit" className={styles['login-submit']}>
            Iniciar sesión
          </button>

          <p className={styles['login-footer']}>
            ¿No tenés cuenta?{' '}
            <button
              type="button"
              className={styles['login-link']}
              onClick={() => router.push('/register')}
            >
              Registrate
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
