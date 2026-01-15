'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Check } from 'lucide-react';
import { isAuthenticated } from '@/lib/auth';
import styles from './page.module.scss';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated()) {
      router.push('/income');
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setIsSuccess(false);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem('usuario', JSON.stringify(data.usuario));
        setIsSuccess(true);
        setTimeout(() => {
          router.push('/income');
        }, 1000);
      } else {
        setError(data.error || 'Error al iniciar sesión');
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Error:', error);
      setError('Error al iniciar sesión');
      setIsLoading(false);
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

          {error && (
            <p className={styles['login-error']}>{error}</p>
          )}
          <button 
            type="submit" 
            className={styles['login-submit']}
            disabled={isLoading || isSuccess}
          >
            {isSuccess ? (
              <Check size={24} strokeWidth={2.5} />
            ) : (
              'Iniciar sesión'
            )}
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
