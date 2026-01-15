import { NextRequest } from 'next/server';
import { cookies } from 'next/headers';

export const getUsuarioIdFromRequest = async (request: NextRequest): Promise<number | null> => {
  const cookieStore = await cookies();
  const usuarioId = cookieStore.get('usuario_id');
  
  if (!usuarioId) {
    return null;
  }
  
  try {
    return parseInt(usuarioId.value);
  } catch {
    return null;
  }
};

export const getUsuarioIdFromCookies = async (): Promise<number | null> => {
  const cookieStore = await cookies();
  const usuarioId = cookieStore.get('usuario_id');
  
  if (!usuarioId) {
    return null;
  }
  
  try {
    return parseInt(usuarioId.value);
  } catch {
    return null;
  }
};
