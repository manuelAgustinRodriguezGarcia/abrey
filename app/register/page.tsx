'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { isAuthenticated } from '@/lib/auth';
import styles from './page.module.scss';

export default function RegisterPage() {
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated()) {
      router.push('/income');
    }
  }, [router]);

  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      alert('Las contraseñas no coinciden');
      return;
    }

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, apellido, email, password }),
      });

      const data = await response.json();

      if (data.success) {
        setShowSuccessModal(true);
        setTimeout(() => {
          router.push('/login');
        }, 2000);
      } else {
        alert(data.error || 'Error al crear la cuenta');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error al crear la cuenta');
    }
  };

  return (
    <div className={styles.register}>
      <div className={styles['register-container']}>
        <h1 className={styles['register-logo']}>Abrey</h1>
        <p className={styles['register-subtitle']}>Creá tu cuenta</p>

        <form className={styles['register-form']} onSubmit={handleSubmit}>
          <div className={styles['register-field']}>
            <label className={styles['register-label']}>Nombre</label>
            <input
              type="text"
              className={styles['register-input']}
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Tu nombre"
              required
            />
          </div>

          <div className={styles['register-field']}>
            <label className={styles['register-label']}>Apellido</label>
            <input
              type="text"
              className={styles['register-input']}
              value={apellido}
              onChange={(e) => setApellido(e.target.value)}
              placeholder="Tu apellido"
              required
            />
          </div>

          <div className={styles['register-field']}>
            <label className={styles['register-label']}>Email</label>
            <input
              type="email"
              className={styles['register-input']}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              required
            />
          </div>

          <div className={styles['register-field']}>
            <label className={styles['register-label']}>Contraseña</label>
            <div className={styles['register-password-container']}>
              <input
                type={showPassword ? 'text' : 'password'}
                className={styles['register-input']}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                className={styles['register-password-toggle']}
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

          <div className={styles['register-field']}>
            <label className={styles['register-label']}>Confirmar Contraseña</label>
            <div className={styles['register-password-container']}>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                className={styles['register-input']}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                className={styles['register-password-toggle']}
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? (
                  <EyeOff size={20} strokeWidth={2} />
                ) : (
                  <Eye size={20} strokeWidth={2} />
                )}
              </button>
            </div>
          </div>

          <button type="submit" className={styles['register-submit']}>
            Crear cuenta
          </button>

          <p className={styles['register-footer']}>
            ¿Ya tenés cuenta?{' '}
            <button
              type="button"
              className={styles['register-link']}
              onClick={() => router.push('/login')}
            >
              Iniciá sesión
            </button>
          </p>
        </form>
      </div>

      {showSuccessModal && (
        <div className={styles['success-modal']}>
          <div className={styles['success-modal-content']}>
            <CheckCircle2 size={64} strokeWidth={2} className={styles['success-icon']} />
            <h2 className={styles['success-title']}>¡Cuenta creada exitosamente!</h2>
            <p className={styles['success-message']}>Redirigiendo al login...</p>
          </div>
        </div>
      )}
    </div>
  );
}
