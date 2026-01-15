export interface Usuario {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
}

export const getUsuario = (): Usuario | null => {
  if (typeof window === 'undefined') return null;
  
  const usuarioStr = localStorage.getItem('usuario');
  if (!usuarioStr) return null;
  
  try {
    return JSON.parse(usuarioStr);
  } catch {
    return null;
  }
};

export const isAuthenticated = (): boolean => {
  return getUsuario() !== null;
};

export const logout = async (): Promise<void> => {
  if (typeof window === 'undefined') return;
  
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
    });
  } catch (error) {
    console.error('Error al cerrar sesión:', error);
  }
  
  localStorage.removeItem('usuario');
};
