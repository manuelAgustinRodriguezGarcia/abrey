'use client';

import { CircleDollarSign, HandCoins, PiggyBank, Banknote, Landmark, Eye, EyeOff, CircleUserRound } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import AuthGuard from '@/components/AuthGuard';
import { getUsuario, logout, Usuario } from '@/lib/auth';
import styles from './page.module.scss';

interface Ingreso {
  id: number;
  motivo: string;
  seccion: string;
  monto: number;
  fecha: string;
  tipo_pago: 'efectivo' | 'virtual';
}

interface Gasto {
  id: number;
  motivo: string;
  seccion: string;
  monto: number;
  fecha: string;
  tipo_pago: 'efectivo' | 'virtual';
  tipo_gasto: 'comun' | 'fijo';
}

export default function SavingsPage() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [balanceEfectivo, setBalanceEfectivo] = useState(0);
  const [balanceVirtual, setBalanceVirtual] = useState(0);
  const [showBalanceEfectivo, setShowBalanceEfectivo] = useState(true);
  const [showBalanceVirtual, setShowBalanceVirtual] = useState(true);

  const formatMonto = (valor: number): string => {
    return new Intl.NumberFormat('es-ES', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(valor);
  };

  const calcularBalance = async () => {
    try {
      const [ingresosRes, gastosRes] = await Promise.all([
        fetch('/api/ingresos', { credentials: 'include' }),
        fetch('/api/gastos', { credentials: 'include' })
      ]);

      const { ingresos: ingresosData } = await ingresosRes.json();
      const { gastos: gastosData } = await gastosRes.json();
      
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      
      const ingresosEfectivo = (ingresosData || [])
        .filter((i: Ingreso) => {
          const fechaIngreso = new Date(i.fecha + 'T00:00:00');
          return i.tipo_pago === 'efectivo' && fechaIngreso <= hoy;
        })
        .reduce((sum: number, i: Ingreso) => sum + i.monto, 0);
      
      const ingresosVirtual = (ingresosData || [])
        .filter((i: Ingreso) => {
          const fechaIngreso = new Date(i.fecha + 'T00:00:00');
          return i.tipo_pago === 'virtual' && fechaIngreso <= hoy;
        })
        .reduce((sum: number, i: Ingreso) => sum + i.monto, 0);
      
      const gastosEfectivo = (gastosData || [])
        .filter((g: Gasto) => {
          const fechaGasto = new Date(g.fecha + 'T00:00:00');
          return g.tipo_pago === 'efectivo' && fechaGasto <= hoy;
        })
        .reduce((sum: number, g: Gasto) => sum + g.monto, 0);
      
      const gastosVirtual = (gastosData || [])
        .filter((g: Gasto) => {
          const fechaGasto = new Date(g.fecha + 'T00:00:00');
          return g.tipo_pago === 'virtual' && fechaGasto <= hoy;
        })
        .reduce((sum: number, g: Gasto) => sum + g.monto, 0);
      
      setBalanceEfectivo(ingresosEfectivo - gastosEfectivo);
      setBalanceVirtual(ingresosVirtual - gastosVirtual);
    } catch (error) {
      console.error('Error calculando balance:', error);
    }
  };

  useEffect(() => {
    const usuarioData = getUsuario();
    setUsuario(usuarioData);
    calcularBalance();
  }, []);

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };


  return (
    <AuthGuard>
      <div className={styles.savings}>
      <header className={styles['page-header']}>
        <div className={styles['header-top']}>
          <div className={styles['user-container']}>
            <div className={styles['user-top']}>
              <CircleUserRound size={24} strokeWidth={2.5} className={styles['user-icon']} />
              <span className={styles['user-name']}>{usuario?.nombre} {usuario?.apellido}</span>
            </div>
            <button className={styles['user-logout']} onClick={handleLogout}>
              Cerrar sesión
            </button>
          </div>
          <h1 className={styles['page-title']}>Abrey</h1>
          <div className={styles['balance-container']}>
            <div className={styles['balance-item']}>
              <Banknote size={20} strokeWidth={2.5} className={styles['balance-icon-efectivo']} />
              {showBalanceEfectivo ? (
                <span className={styles['balance-amount']}>
                  $ {formatMonto(balanceEfectivo)}
                </span>
              ) : (
                <span className={styles['balance-amount-hidden']}>•••••</span>
              )}
              <button
                className={styles['balance-toggle']}
                onClick={() => setShowBalanceEfectivo(!showBalanceEfectivo)}
                aria-label={showBalanceEfectivo ? 'Ocultar balance efectivo' : 'Mostrar balance efectivo'}
              >
                {showBalanceEfectivo ? (
                  <Eye size={18} strokeWidth={2.5} />
                ) : (
                  <EyeOff size={18} strokeWidth={2.5} />
                )}
              </button>
            </div>
            <div className={styles['balance-item']}>
              <Landmark size={20} strokeWidth={2.5} className={styles['balance-icon-virtual']} />
              {showBalanceVirtual ? (
                <span className={styles['balance-amount']}>
                  $ {formatMonto(balanceVirtual)}
                </span>
              ) : (
                <span className={styles['balance-amount-hidden']}>•••••</span>
              )}
              <button
                className={styles['balance-toggle']}
                onClick={() => setShowBalanceVirtual(!showBalanceVirtual)}
                aria-label={showBalanceVirtual ? 'Ocultar balance virtual' : 'Mostrar balance virtual'}
              >
                {showBalanceVirtual ? (
                  <Eye size={18} strokeWidth={2.5} />
                ) : (
                  <EyeOff size={18} strokeWidth={2.5} />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className={styles['savings-content']}>
        <p className={styles['savings-message']}>Página de ahorros en construcción...</p>
      </div>

      <nav className={styles['bottom-nav']}>
        <button 
          className={styles['bottom-nav-item']}
          onClick={() => router.push('/income')}
        >
          <HandCoins size={24} strokeWidth={2.5} />
          <span>Ingresos</span>
        </button>
        <button 
          className={styles['bottom-nav-item']}
          onClick={() => router.push('/expenses')}
        >
          <CircleDollarSign size={24} strokeWidth={2.5} />
          <span>Gastos</span>
        </button>
        <button className={`${styles['bottom-nav-item']} ${styles['bottom-nav-item-active']}`}>
          <PiggyBank size={24} strokeWidth={2.5} />
          <span>Ahorros</span>
        </button>
      </nav>
      </div>
    </AuthGuard>
  );
}
