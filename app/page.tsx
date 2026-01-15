'use client';

import { HandCoins, CircleDollarSign, PiggyBank } from 'lucide-react';
import { useRouter } from 'next/navigation';
import styles from './page.module.scss';

export default function Home() {
  const router = useRouter();

  return (
    <div className={styles.home}>
      <h1 className={styles['home-title']}>
        Abrey
      </h1>

      <div className={styles['home-grid']}>
        <button 
          className={`${styles.card} ${styles['card-ingresos']}`}
          onClick={() => router.push('/income')}
        >
          <HandCoins size={48} className={styles['card-icon']} strokeWidth={2.5} />
          <span className={styles['card-text']}>INGRESOS</span>
        </button>

        <button className={`${styles.card} ${styles['card-gastos']}`}>
          <CircleDollarSign size={48} className={styles['card-icon']} strokeWidth={2.5} />
          <span className={styles['card-text']}>GASTOS</span>
        </button>

        <button className={`${styles.card} ${styles['card-ahorros']}`}>
          <PiggyBank size={48} className={styles['card-icon']} strokeWidth={2.5} />
          <span className={styles['card-text']}>AHORROS</span>
        </button>
      </div>
    </div>
  );
}
