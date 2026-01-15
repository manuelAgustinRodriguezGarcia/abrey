'use client';

import { HandCoins, Plus, X, Save, Landmark, BanknoteIcon, Wallet, PiggyBank, DollarSign, Pencil, Trash2, CircleDollarSign, Banknote, Cigarette, Plane, Motorbike, Car, Truck, Paintbrush, Gamepad2, HandMetal, PartyPopper, Cake, Utensils, Coffee, Croissant, Martini, House, Bone, Clapperboard, Music4, Cannabis, Fuel, ShoppingCart, ShoppingBasket, Handbag, ArrowRightLeft, Hamburger, ChartColumnStacked, TvMinimalPlay, ChevronDown, ChevronUp, Eye, EyeOff, CircleUserRound } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AuthGuard from '@/components/AuthGuard';
import { getUsuario, logout, Usuario } from '@/lib/auth';
import styles from './page.module.scss';

interface Gasto {
  id: number;
  motivo: string;
  seccion: string;
  monto: number;
  fecha: string;
  tipo_pago: 'efectivo' | 'virtual';
  tipo_gasto: 'comun' | 'fijo';
  creado_en?: string;
}

interface Ingreso {
  id: number;
  motivo: string;
  seccion: string;
  monto: number;
  fecha: string;
  tipo_pago: 'efectivo' | 'virtual';
}

interface Categoria {
  id: number;
  nombre: string;
  icono: string;
  creado_en?: string;
}

export default function ExpensesPage() {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isCategoryModalClosing, setIsCategoryModalClosing] = useState(false);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [nuevaCategoriaNombre, setNuevaCategoriaNombre] = useState('');
  const [nuevaCategoriaIcono, setNuevaCategoriaIcono] = useState<string>('cigarette');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [expandedMonths, setExpandedMonths] = useState<Set<string>>(new Set());
  const [closingMonths, setClosingMonths] = useState<Set<string>>(new Set());
  const [motivo, setMotivo] = useState('');
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [selectedIcon, setSelectedIcon] = useState<string>('circledollar');
  const [monto, setMonto] = useState('');
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
  const [tipoPago, setTipoPago] = useState<'efectivo' | 'virtual'>('efectivo');
  const [tipoGasto, setTipoGasto] = useState<'comun' | 'fijo'>('comun');
  const [tipoGastoFijo, setTipoGastoFijo] = useState<'cuotas' | 'recurrente'>('recurrente');
  const [numeroCuotas, setNumeroCuotas] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [gastos, setGastos] = useState<Gasto[]>([]);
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

  const categoryIcons = [
    { id: 'cigarette', Icon: Cigarette },
    { id: 'plane', Icon: Plane },
    { id: 'motorbike', Icon: Motorbike },
    { id: 'car', Icon: Car },
    { id: 'truck', Icon: Truck },
    { id: 'paintbrush', Icon: Paintbrush },
    { id: 'gamepad2', Icon: Gamepad2 },
    { id: 'handmetal', Icon: HandMetal },
    { id: 'partypopper', Icon: PartyPopper },
    { id: 'piggybank', Icon: PiggyBank },
    { id: 'cake', Icon: Cake },
    { id: 'utensils', Icon: Utensils },
    { id: 'coffee', Icon: Coffee },
    { id: 'croissant', Icon: Croissant },
    { id: 'martini', Icon: Martini },
    { id: 'house', Icon: House },
    { id: 'bone', Icon: Bone },
    { id: 'clapperboard', Icon: Clapperboard },
    { id: 'music4', Icon: Music4 },
    { id: 'cannabis', Icon: Cannabis },
    { id: 'fuel', Icon: Fuel },
    { id: 'shoppingcart', Icon: ShoppingCart },
    { id: 'shoppingbasket', Icon: ShoppingBasket },
    { id: 'handbag', Icon: Handbag },
    { id: 'arrowrightleft', Icon: ArrowRightLeft },
    { id: 'hamburger', Icon: Hamburger },
    { id: 'chartcolumnstacked', Icon: ChartColumnStacked },
    { id: 'tvminimalplay', Icon: TvMinimalPlay },
  ];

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

  const cargarGastos = async () => {
    try {
      const response = await fetch('/api/gastos', { credentials: 'include' });
      const data = await response.json();
      if (data.success) {
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        
        const gastosActuales = data.gastos.filter((gasto: Gasto) => {
          const fechaGasto = new Date(gasto.fecha + 'T00:00:00');
          return fechaGasto <= hoy;
        });
        
        setGastos(gastosActuales);
      }
    } catch (error) {
      console.error('Error cargando gastos:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const cargarCategorias = async () => {
    try {
      const response = await fetch('/api/categorias', { credentials: 'include' });
      const data = await response.json();
      if (data.success) {
        setCategorias(data.categorias);
      }
    } catch (error) {
      console.error('Error cargando categorías:', error);
    }
  };

  useEffect(() => {
    const usuarioData = getUsuario();
    setUsuario(usuarioData);
    cargarCategorias();
    cargarGastos();
    calcularBalance();
  }, []);

  useEffect(() => {
    if (isModalOpen || isCategoryModalOpen) {
      document.body.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
    }

    return () => {
      document.body.classList.remove('modal-open');
    };
  }, [isModalOpen, isCategoryModalOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (isDropdownOpen && !target.closest(`.${styles['modal-dropdown-container']}`)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  const getIconComponent = (iconId: string) => {
    const icon = categoryIcons.find(i => i.id === iconId);
    return icon ? icon.Icon : CircleDollarSign;
  };

  const groupByMonth = (gastos: Gasto[]) => {
    const grouped: { [key: string]: Gasto[] } = {};
    
    gastos.forEach((gasto) => {
      const date = new Date(gasto.fecha + 'T00:00:00');
      const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!grouped[monthYear]) {
        grouped[monthYear] = [];
      }
      grouped[monthYear].push(gasto);
    });

    return Object.entries(grouped)
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([monthYear, gastos]) => ({
        monthYear,
        gastos: gastos.sort((a, b) => new Date(b.fecha + 'T00:00:00').getTime() - new Date(a.fecha + 'T00:00:00').getTime())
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

  const handleOpenCategoryModal = () => {
    setIsCategoryModalOpen(true);
  };

  const handleCloseCategoryModal = () => {
    setIsCategoryModalClosing(true);
    setTimeout(() => {
      setIsCategoryModalOpen(false);
      setIsCategoryModalClosing(false);
      setNuevaCategoriaNombre('');
      setNuevaCategoriaIcono('cigarette');
    }, 700);
  };

  const handleSaveCategory = async () => {
    if (!nuevaCategoriaNombre) return;

    try {
      const response = await fetch('/api/categorias', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: nuevaCategoriaNombre,
          icono: nuevaCategoriaIcono,
        }),
      });

      if (response.ok) {
        await cargarCategorias();
        handleCloseCategoryModal();
      }
    } catch (error) {
      console.error('Error guardando categoría:', error);
    }
  };

  const handleOpen = () => {
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsModalOpen(false);
      setIsClosing(false);
      setMotivo('');
      setMonto('');
      setFecha(new Date().toISOString().split('T')[0]);
      setSelectedIcon('circledollar');
      setSelectedCategoryId(null);
      setTipoPago('efectivo');
      setTipoGasto('comun');
      setTipoGastoFijo('recurrente');
      setNumeroCuotas('');
      setEditingId(null);
    }, 700);
  };

  const handleSave = async () => {
    if (!motivo || !monto || !selectedCategoryId) return;
    
    if (tipoGasto === 'fijo' && tipoGastoFijo === 'cuotas' && !numeroCuotas) return;

    const montoNumerico = parseMontoInput(monto);
    const categoriaSeleccionada = categorias.find(c => c.id === selectedCategoryId);
    
    if (!categoriaSeleccionada) return;
    
    try {
      if (editingId) {
        const response = await fetch(`/api/gastos/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            motivo,
            seccion: categoriaSeleccionada.icono,
            monto: montoNumerico,
            fecha,
            tipo_pago: tipoPago,
            tipo_gasto: tipoGasto,
          }),
        });

        if (response.ok) {
          await cargarGastos();
          await calcularBalance();
        }
      } else {
        if (tipoGasto === 'fijo') {
          if (tipoGastoFijo === 'cuotas') {
            const numCuotas = parseInt(numeroCuotas);
            const fechaBase = new Date(fecha + 'T00:00:00');
            
            for (let i = 0; i < numCuotas; i++) {
              const fechaCuota = new Date(fechaBase);
              fechaCuota.setMonth(fechaCuota.getMonth() + i);
              
              const response = await fetch('/api/gastos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  motivo: `${motivo} (Cuota ${i + 1}/${numCuotas})`,
                  seccion: categoriaSeleccionada.icono,
                  monto: montoNumerico,
                  fecha: fechaCuota.toISOString().split('T')[0],
                  tipo_pago: tipoPago,
                  tipo_gasto: tipoGasto,
                }),
              });

              if (!response.ok) {
                console.error(`Error guardando cuota ${i + 1}`);
              }
            }
            
            await cargarGastos();
            await calcularBalance();
            handleClose();
            return;
          } else {
            const fechaBase = new Date(fecha + 'T00:00:00');
            const mesesRecurrentes = 24;
            
            for (let i = 0; i < mesesRecurrentes; i++) {
              const fechaRecurrente = new Date(fechaBase);
              fechaRecurrente.setMonth(fechaRecurrente.getMonth() + i);
              
              const response = await fetch('/api/gastos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  motivo: `${motivo} (Gasto Fijo)`,
                  seccion: categoriaSeleccionada.icono,
                  monto: montoNumerico,
                  fecha: fechaRecurrente.toISOString().split('T')[0],
                  tipo_pago: tipoPago,
                  tipo_gasto: tipoGasto,
                }),
              });

              if (!response.ok) {
                console.error(`Error guardando gasto fijo del mes ${i + 1}`);
              }
            }
            
            await cargarGastos();
            await calcularBalance();
            handleClose();
            return;
          }
        } else {
          const response = await fetch('/api/gastos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              motivo,
              seccion: categoriaSeleccionada.icono,
              monto: montoNumerico,
              fecha,
              tipo_pago: tipoPago,
              tipo_gasto: tipoGasto,
            }),
          });

          if (response.ok) {
            await cargarGastos();
            await calcularBalance();
          }
        }
      }
      
      handleClose();
    } catch (error) {
      console.error('Error guardando gasto:', error);
    }
  };

  const handleEdit = (gasto: Gasto) => {
    setEditingId(gasto.id);
    setMotivo(gasto.motivo);
    setMonto(formatMontoInput(gasto.monto.toString().replace('.', ',')));
    setFecha(gasto.fecha);
    
    const categoria = categorias.find(c => c.icono === gasto.seccion);
    if (categoria) {
      setSelectedCategoryId(categoria.id);
    }
    
    setTipoPago(gasto.tipo_pago);
    setTipoGasto(gasto.tipo_gasto || 'comun');
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      const gastoAEliminar = gastos.find(g => g.id === id);
      
      const response = await fetch(`/api/gastos/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (response.ok) {
        await cargarGastos();
        await calcularBalance();
      }
    } catch (error) {
      console.error('Error eliminando gasto:', error);
    }
  };

  return (
    <AuthGuard>
      <div className={styles.expenses}>
      <header className={styles['page-header']}>
        <div className={styles['header-top']}>
          <div className={styles['user-container']}>
            <div className={styles['user-top']}>
              <CircleUserRound size={24} strokeWidth={2.5} className={styles['user-icon']} />
              <span className={styles['user-name']}>{usuario?.nombre} {usuario?.apellido}</span>
            </div>
            <button className={styles['user-logout']} onClick={async () => { await logout(); router.push('/login'); }}>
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

      <div className={styles['expense-content']}>
        {gastos.length > 0 && (
          <div className={styles['expense-list']}>
            {groupByMonth(gastos).map(({ monthYear, gastos: gastosDelMes }) => (
              <div key={monthYear} className={styles['expense-month-section']}>
                <button
                  className={styles['expense-month-header']}
                  onClick={() => toggleMonth(monthYear)}
                >
                  <span className={styles['expense-month-title']}>
                    {getMonthName(monthYear)}
                  </span>
                  {expandedMonths.has(monthYear) ? (
                    <ChevronUp size={24} strokeWidth={2.5} />
                  ) : (
                    <ChevronDown size={24} strokeWidth={2.5} />
                  )}
                </button>
                {expandedMonths.has(monthYear) && (
                  <div className={`${styles['expense-month-list']} ${closingMonths.has(monthYear) ? styles['expense-month-list-closing'] : ''}`}>
                    {gastosDelMes.map((gasto) => {
                      const IconComponent = getIconComponent(gasto.seccion);
                      return (
                        <div key={gasto.id} className={styles['expense-card']}>
                          <div className={styles['expense-card-icon']}>
                            <IconComponent size={28} strokeWidth={2.5} />
                          </div>
                          <div className={styles['expense-card-content']}>
                            <h3 className={styles['expense-card-title']}>{gasto.motivo}</h3>
                            <p className={styles['expense-card-date']}>
                              {new Date(gasto.fecha + 'T00:00:00').toLocaleDateString('es-ES', {
                                day: '2-digit',
                                month: 'long',
                                year: 'numeric'
                              })}
                            </p>
                          </div>
                          <div className={styles['expense-card-amount-wrapper']}>
                            <div className={`${styles['expense-card-payment-icon']} ${
                              gasto.tipo_pago === 'efectivo' 
                                ? styles['expense-card-payment-icon-efectivo'] 
                                : styles['expense-card-payment-icon-virtual']
                            }`}>
                              {gasto.tipo_pago === 'efectivo' ? (
                                <Banknote size={20} strokeWidth={2.5} />
                              ) : (
                                <Landmark size={20} strokeWidth={2.5} />
                              )}
                            </div>
                            <span className={styles['expense-card-amount']}>
                              $ {formatMonto(gasto.monto)}
                            </span>
                          </div>
                          <div className={styles['expense-card-actions']}>
                            <button
                              className={styles['expense-card-edit']}
                              onClick={() => handleEdit(gasto)}
                            >
                              <Pencil size={18} strokeWidth={2.5} />
                            </button>
                            <button
                              className={styles['expense-card-delete']}
                              onClick={() => handleDelete(gasto.id)}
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

        {gastos.length === 0 && (
          <div className={styles['expense-empty']}>
            <CircleDollarSign size={80} strokeWidth={1.5} />
            <p>No hay gastos registrados</p>
          </div>
        )}
      </div>

      <button className={styles['expense-add-button']} onClick={handleOpen}>
        <Plus size={28} strokeWidth={2.5} />
        <span>Gasto</span>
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
              {editingId ? 'Editá tu gasto' : 'Agregá tu nuevo gasto'}
            </h2>

            <div className={styles['modal-toggle-container']}>
              <button
                type="button"
                className={`${styles['modal-toggle']} ${tipoGasto === 'comun' ? styles['modal-toggle-left'] : styles['modal-toggle-right']}`}
                onClick={() => setTipoGasto(tipoGasto === 'comun' ? 'fijo' : 'comun')}
              >
                <div className={styles['modal-toggle-slider']}>
                  <div className={styles['modal-toggle-circle']}></div>
                </div>
                <div className={styles['modal-toggle-labels']}>
                  <span className={`${styles['modal-toggle-label']} ${tipoGasto === 'comun' ? styles['modal-toggle-label-active'] : ''}`}>
                    Gasto Común
                  </span>
                  <span className={`${styles['modal-toggle-label']} ${tipoGasto === 'fijo' ? styles['modal-toggle-label-active'] : ''}`}>
                    Gasto Fijo
                  </span>
                </div>
              </button>
              <p className={styles['modal-toggle-description']}>
                {tipoGasto === 'comun' 
                  ? 'Se registra una sola vez en la fecha que indiques'
                  : 'Se descuenta automáticamente todos los meses en la misma fecha'}
              </p>
            </div>

            <div className={styles['modal-form']}>
              <div className={styles['modal-field']}>
                <label className={styles['modal-label']}>Motivo</label>
                <input
                  type="text"
                  className={styles['modal-input']}
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  placeholder="Ej: Supermercado, Transporte"
                />
              </div>

              {tipoGasto === 'fijo' && (
                <div className={styles['modal-dropdown-container']}>
                  <label className={styles['modal-label']}>Tipo de gasto fijo</label>
                  <button
                    type="button"
                    className={styles['modal-dropdown-button']}
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  >
                    <span>{tipoGastoFijo === 'cuotas' ? 'Cuotas' : 'Gastos Fijos'}</span>
                    <ChevronDown size={20} className={`${styles['modal-dropdown-icon']} ${isDropdownOpen ? styles['modal-dropdown-icon-open'] : ''}`} />
                  </button>
                  {isDropdownOpen && (
                    <div className={styles['modal-dropdown-menu']}>
                      <button
                        type="button"
                        className={`${styles['modal-dropdown-item']} ${tipoGastoFijo === 'cuotas' ? styles['modal-dropdown-item-active'] : ''}`}
                        onClick={() => {
                          setTipoGastoFijo('cuotas');
                          setIsDropdownOpen(false);
                        }}
                      >
                        Cuotas
                      </button>
                      <button
                        type="button"
                        className={`${styles['modal-dropdown-item']} ${tipoGastoFijo === 'recurrente' ? styles['modal-dropdown-item-active'] : ''}`}
                        onClick={() => {
                          setTipoGastoFijo('recurrente');
                          setIsDropdownOpen(false);
                        }}
                      >
                        Gastos Fijos
                      </button>
                    </div>
                  )}
                </div>
              )}

              {tipoGasto === 'fijo' && tipoGastoFijo === 'cuotas' && (
                <div className={styles['modal-field']}>
                  <label className={styles['modal-label']}>Número de cuotas</label>
                  <input
                    type="number"
                    className={styles['modal-input-number']}
                    value={numeroCuotas}
                    onChange={(e) => setNumeroCuotas(e.target.value)}
                    placeholder="Ej: 12"
                    min="1"
                  />
                </div>
              )}

              <div className={styles['modal-field']}>
                <div className={styles['modal-category-header']}>
                  <label className={styles['modal-label']}>Categoría</label>
                  <button
                    type="button"
                    className={styles['modal-add-category-button']}
                    onClick={handleOpenCategoryModal}
                  >
                    <Plus size={18} strokeWidth={2.5} />
                    Nueva Categoría
                  </button>
                </div>
                {categorias.length > 0 ? (
                  <div className={styles['modal-categories']}>
                    {categorias.map((categoria) => {
                      const IconComponent = getIconComponent(categoria.icono);
                      return (
                        <button
                          key={categoria.id}
                          type="button"
                          className={`${styles['modal-category-button']} ${
                            selectedCategoryId === categoria.id ? styles['modal-category-button-active'] : ''
                          }`}
                          onClick={() => setSelectedCategoryId(categoria.id)}
                          title={categoria.nombre}
                        >
                          <IconComponent size={24} strokeWidth={2.5} />
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className={styles['modal-no-categories']}>
                    No tienes ninguna categoría de gastos...
                  </p>
                )}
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
                className={styles['modal-save-button']} 
                onClick={handleSave}
              >
                <Save size={20} strokeWidth={2.5} />
                <span>{editingId ? 'Actualizar Gasto' : 'Guardar Gasto'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {isCategoryModalOpen && (
        <div className={`${styles['category-modal']} ${isCategoryModalClosing ? styles['category-modal-closing'] : ''}`}>
          <div 
            className={styles['category-modal-backdrop']} 
            onClick={handleCloseCategoryModal}
          />
          <div className={`${styles['category-modal-content']} ${isCategoryModalClosing ? styles['category-modal-content-closing'] : ''}`}>
            <button 
              className={styles['category-modal-close']} 
              onClick={handleCloseCategoryModal}
            >
              <X size={24} />
            </button>

            <h2 className={styles['category-modal-title']}>Nueva Categoría</h2>

            <div className={styles['category-modal-form']}>
              <div className={styles['category-modal-field']}>
                <div className={styles['category-modal-icons']}>
                  {categoryIcons.map(({ id, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      className={`${styles['category-modal-icon-button']} ${
                        nuevaCategoriaIcono === id ? styles['category-modal-icon-button-active'] : ''
                      }`}
                      onClick={() => setNuevaCategoriaIcono(id)}
                    >
                      <Icon size={24} strokeWidth={2.5} />
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles['category-modal-field']}>
                <label className={styles['category-modal-label']}>Nombre</label>
                <input
                  type="text"
                  className={styles['category-modal-input']}
                  value={nuevaCategoriaNombre}
                  onChange={(e) => setNuevaCategoriaNombre(e.target.value)}
                  placeholder="Ej: Transporte, Comida"
                />
              </div>

              <button 
                className={styles['category-modal-save-button']} 
                onClick={handleSaveCategory}
              >
                <Save size={20} strokeWidth={2.5} />
                <span>Agregar Categoría</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <nav className={styles['bottom-nav']}>
        <button 
          className={styles['bottom-nav-item']}
          onClick={() => router.push('/income')}
        >
          <HandCoins size={24} strokeWidth={2.5} />
          <span>Ingresos</span>
        </button>
        <button className={`${styles['bottom-nav-item']} ${styles['bottom-nav-item-active']}`}>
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
