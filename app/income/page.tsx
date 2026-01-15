'use client';

import { HandCoins, Plus, X, Save, Landmark, BanknoteIcon, Wallet, PiggyBank, DollarSign, Pencil, Trash2, CircleDollarSign, Banknote, ChevronDown, ChevronUp, Eye, EyeOff, CircleUserRound } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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
  creado_en?: string;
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

export default function IncomePage() {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [motivo, setMotivo] = useState('');
  const [selectedIcon, setSelectedIcon] = useState<string>('handcoins');
  const [monto, setMonto] = useState('');
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
  const [tipoPago, setTipoPago] = useState<'efectivo' | 'virtual'>('efectivo');
  const [ingresos, setIngresos] = useState<Ingreso[]>([]);
  const [balanceEfectivo, setBalanceEfectivo] = useState(0);
  const [balanceVirtual, setBalanceVirtual] = useState(0);
  const [showBalanceEfectivo, setShowBalanceEfectivo] = useState(true);
  const [showBalanceVirtual, setShowBalanceVirtual] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedMonths, setExpandedMonths] = useState<Set<string>>(new Set());
  const [closingMonths, setClosingMonths] = useState<Set<string>>(new Set());
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  const formatMonto = (valor: number): string => {
    return new Intl.NumberFormat('es-ES', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(valor);
  };

  const formatMontoInput = (valor: string): string => {
    const limpio = valor.replace(/[^\d,]/g, '');
    const partes = limpio.split(',');
    const entero = partes[0];
    const decimal = partes[1];
    
    const enteroFormateado = entero.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    
    return decimal !== undefined ? `${enteroFormateado},${decimal}` : enteroFormateado;
  };

  const parseMontoInput = (valor: string): number => {
    const limpio = valor.replace(/\./g, '').replace(',', '.');
    return parseFloat(limpio) || 0;
  };

  const handleMontoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const valorFormateado = formatMontoInput(e.target.value);
    setMonto(valorFormateado);
  };

  const icons = [
    { id: 'landmark', Icon: Landmark },
    { id: 'banknote', Icon: BanknoteIcon },
    { id: 'wallet', Icon: Wallet },
    { id: 'piggybank', Icon: PiggyBank },
    { id: 'handcoins', Icon: HandCoins },
  ];

  const calcularBalance = async () => {
    try {
      const [ingresosRes, gastosRes] = await Promise.all([
        fetch('/api/ingresos'),
        fetch('/api/gastos')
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

  const cargarIngresos = async () => {
    try {
      const response = await fetch('/api/ingresos');
      const data = await response.json();
      if (data.success) {
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        
        const ingresosActuales = data.ingresos.filter((ingreso: Ingreso) => {
          const fechaIngreso = new Date(ingreso.fecha + 'T00:00:00');
          return fechaIngreso <= hoy;
        });
        
        setIngresos(ingresosActuales);
      }
    } catch (error) {
      console.error('Error cargando ingresos:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const usuarioData = getUsuario();
    setUsuario(usuarioData);
    cargarIngresos();
    calcularBalance();
  }, []);

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };


  useEffect(() => {
    if (isModalOpen) {
      document.body.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
    }

    return () => {
      document.body.classList.remove('modal-open');
    };
  }, [isModalOpen]);

  const getIconComponent = (iconId: string) => {
    const icon = icons.find(i => i.id === iconId);
    return icon ? icon.Icon : HandCoins;
  };

  const groupByMonth = (ingresos: Ingreso[]) => {
    const grouped: { [key: string]: Ingreso[] } = {};
    
    ingresos.forEach((ingreso) => {
      const date = new Date(ingreso.fecha + 'T00:00:00');
      const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!grouped[monthYear]) {
        grouped[monthYear] = [];
      }
      grouped[monthYear].push(ingreso);
    });

    return Object.entries(grouped)
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([monthYear, ingresos]) => ({
        monthYear,
        ingresos: ingresos.sort((a, b) => new Date(b.fecha + 'T00:00:00').getTime() - new Date(a.fecha + 'T00:00:00').getTime())
      }));
  };

  const getMonthName = (monthYear: string) => {
    const [year, month] = monthYear.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  };

  const toggleMonth = (monthYear: string) => {
    if (expandedMonths.has(monthYear)) {
      const newClosing = new Set(closingMonths);
      newClosing.add(monthYear);
      setClosingMonths(newClosing);
      
      setTimeout(() => {
        const newExpanded = new Set(expandedMonths);
        newExpanded.delete(monthYear);
        setExpandedMonths(newExpanded);
        
        const updatedClosing = new Set(closingMonths);
        updatedClosing.delete(monthYear);
        setClosingMonths(updatedClosing);
      }, 300);
    } else {
      const newExpanded = new Set(expandedMonths);
      newExpanded.add(monthYear);
      setExpandedMonths(newExpanded);
    }
  };

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsModalOpen(false);
      setIsClosing(false);
      setEditingId(null);
      setMotivo('');
      setSelectedIcon('handcoins');
      setMonto('');
      setFecha(new Date().toISOString().split('T')[0]);
      setTipoPago('efectivo');
    }, 700);
  };

  const handleSave = async () => {
    if (!motivo || !monto) return;

    const montoNumerico = parseMontoInput(monto);
    
    try {
      if (editingId) {
        const response = await fetch(`/api/ingresos/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            motivo,
            seccion: selectedIcon,
            monto: montoNumerico,
            fecha,
            tipo_pago: tipoPago,
          }),
        });

        if (response.ok) {
          await cargarIngresos();
          await calcularBalance();
        }
      } else {
        const response = await fetch('/api/ingresos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            motivo,
            seccion: selectedIcon,
            monto: montoNumerico,
            fecha,
            tipo_pago: tipoPago,
          }),
        });

        if (response.ok) {
          await cargarIngresos();
          await calcularBalance();
        }
      }
      
      handleClose();
    } catch (error) {
      console.error('Error guardando ingreso:', error);
    }
  };

  const handleEdit = (ingreso: Ingreso) => {
    setEditingId(ingreso.id);
    setMotivo(ingreso.motivo);
    setSelectedIcon(ingreso.seccion);
    setMonto(formatMontoInput(ingreso.monto.toString().replace('.', ',')));
    setFecha(ingreso.fecha);
    setTipoPago(ingreso.tipo_pago || 'efectivo');
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      const response = await fetch(`/api/ingresos/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await cargarIngresos();
        await calcularBalance();
      }
    } catch (error) {
      console.error('Error eliminando ingreso:', error);
    }
  };

  return (
    <AuthGuard>
      <div className={styles.income}>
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
            <span className={styles['balance-amount']}>
              $ {formatMonto(balanceEfectivo)}
            </span>
          </div>
          <div className={styles['balance-item']}>
            <Landmark size={20} strokeWidth={2.5} className={styles['balance-icon-virtual']} />
            <span className={styles['balance-amount']}>
              $ {formatMonto(balanceVirtual)}
            </span>
          </div>
        </div>
        </div>
      </header>

      <div className={styles['income-content']}>
        {ingresos.length > 0 && (
          <div className={styles['income-list']}>
            {groupByMonth(ingresos).map(({ monthYear, ingresos: ingresosDelMes }) => (
              <div key={monthYear} className={styles['income-month-section']}>
                <button
                  className={styles['income-month-header']}
                  onClick={() => toggleMonth(monthYear)}
                >
                  <span className={styles['income-month-title']}>
                    {getMonthName(monthYear)}
                  </span>
                  {expandedMonths.has(monthYear) ? (
                    <ChevronUp size={24} strokeWidth={2.5} />
                  ) : (
                    <ChevronDown size={24} strokeWidth={2.5} />
                  )}
                </button>
                {expandedMonths.has(monthYear) && (
                  <div className={`${styles['income-month-list']} ${closingMonths.has(monthYear) ? styles['income-month-list-closing'] : ''}`}>
                    {ingresosDelMes.map((ingreso) => {
                      const IconComponent = getIconComponent(ingreso.seccion);
                      return (
                        <div key={ingreso.id} className={styles['income-card']}>
                          <div className={styles['income-card-icon']}>
                            <IconComponent size={28} strokeWidth={2.5} />
                          </div>
                          <div className={styles['income-card-content']}>
                            <h3 className={styles['income-card-title']}>{ingreso.motivo}</h3>
                            <p className={styles['income-card-date']}>
                              {new Date(ingreso.fecha + 'T00:00:00').toLocaleDateString('es-ES', {
                                day: '2-digit',
                                month: 'long',
                                year: 'numeric'
                              })}
                            </p>
                          </div>
                          <div className={styles['income-card-amount-wrapper']}>
                            <div className={`${styles['income-card-payment-icon']} ${
                              ingreso.tipo_pago === 'efectivo' 
                                ? styles['income-card-payment-icon-efectivo'] 
                                : styles['income-card-payment-icon-virtual']
                            }`}>
                              {ingreso.tipo_pago === 'efectivo' ? (
                                <Banknote size={20} strokeWidth={2.5} />
                              ) : (
                                <Landmark size={20} strokeWidth={2.5} />
                              )}
                            </div>
                            <span className={styles['income-card-amount']}>
                              $ {formatMonto(ingreso.monto)}
                            </span>
                          </div>
                          <div className={styles['income-card-actions']}>
                            <button
                              className={styles['income-card-edit']}
                              onClick={() => handleEdit(ingreso)}
                            >
                              <Pencil size={18} strokeWidth={2.5} />
                            </button>
                            <button
                              className={styles['income-card-delete']}
                              onClick={() => handleDelete(ingreso.id)}
                            >
                              <Trash2 size={18} strokeWidth={2.5} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {ingresos.length === 0 && (
          <div className={styles['income-empty']}>
            <HandCoins size={80} strokeWidth={1.5} />
            <p>No hay ingresos registrados</p>
          </div>
        )}
      </div>

      <button 
        className={styles['income-add-button']}
        onClick={() => setIsModalOpen(true)}
      >
        <Plus size={28} strokeWidth={3} className={styles['income-add-icon']} />
        <span className={styles['income-add-text']}>Ingreso</span>
      </button>

      {isModalOpen && (
        <div className={`${styles.modal} ${isClosing ? styles['modal-closing'] : ''}`}>
          <div 
            className={styles['modal-backdrop']}
            onClick={handleClose}
          />
          <div className={`${styles['modal-content']} ${isClosing ? styles['modal-content-closing'] : ''}`}>
            <button 
              className={styles['modal-close']}
              onClick={handleClose}
            >
              <X size={24} />
            </button>

            <h2 className={styles['modal-title']}>
              {editingId ? 'Editá tu ingreso' : 'Agregá tu nuevo ingreso'}
            </h2>

            <div className={styles['modal-form']}>
              <div className={styles['modal-field']}>
                <label className={styles['modal-label']}>Motivo</label>
                <input
                  type="text"
                  className={styles['modal-input']}
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  placeholder="Ej: Salario mensual"
                />
              </div>

              <div className={styles['modal-field']}>
                <label className={styles['modal-label']}>Sección</label>
                <div className={styles['modal-icons']}>
                  {icons.map(({ id, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      className={`${styles['modal-icon-button']} ${
                        selectedIcon === id ? styles['modal-icon-button-active'] : ''
                      }`}
                      onClick={() => setSelectedIcon(id)}
                    >
                      <Icon size={24} strokeWidth={2.5} />
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles['modal-field-row']}>
                <div className={styles['modal-field']}>
                  <label className={styles['modal-label']}>Monto</label>
                  <div className={styles['modal-amount-container']}>
                    <input
                      type="text"
                      className={styles['modal-input']}
                      value={monto}
                      onChange={handleMontoChange}
                      placeholder="0,00"
                    />
                    <div className={styles['modal-payment-type']}>
                      <button
                        type="button"
                        className={`${styles['modal-payment-button']} ${styles['modal-payment-button-efectivo']} ${
                          tipoPago === 'efectivo' ? styles['modal-payment-button-active-efectivo'] : ''
                        }`}
                        onClick={() => setTipoPago('efectivo')}
                        title="Efectivo"
                      >
                        <Banknote size={20} strokeWidth={2.5} />
                      </button>
                      <button
                        type="button"
                        className={`${styles['modal-payment-button']} ${styles['modal-payment-button-virtual']} ${
                          tipoPago === 'virtual' ? styles['modal-payment-button-active-virtual'] : ''
                        }`}
                        onClick={() => setTipoPago('virtual')}
                        title="Virtual"
                      >
                        <Landmark size={20} strokeWidth={2.5} />
                      </button>
                    </div>
                  </div>
                </div>

                <div className={styles['modal-field']}>
                  <label className={styles['modal-label']}>Fecha</label>
                  <input
                    type="date"
                    className={styles['modal-input']}
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                  />
                </div>
              </div>

              <button 
                className={styles['modal-save']}
                onClick={handleSave}
              >
                <Save size={24} strokeWidth={2.5} />
                {editingId ? 'Actualizar Ingreso' : 'Guardar Ingreso'}
              </button>
            </div>
          </div>
        </div>
      )}

      <nav className={styles['bottom-nav']}>
        <button className={`${styles['bottom-nav-item']} ${styles['bottom-nav-item-active']}`}>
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
        <button 
          className={styles['bottom-nav-item']}
          onClick={() => router.push('/savings')}
        >
          <PiggyBank size={24} strokeWidth={2.5} />
          <span>Ahorros</span>
        </button>
      </nav>
      </div>
    </AuthGuard>
  );
}
