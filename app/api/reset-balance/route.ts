import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import db from '@/lib/db';

export async function POST() {
  try {
    const cookieStore = await cookies();
    const usuarioIdCookie = cookieStore.get('usuario_id');
    
    if (!usuarioIdCookie) {
      return NextResponse.json(
        { success: false, error: 'No autorizado' },
        { status: 401 }
      );
    }

    const usuarioId = parseInt(usuarioIdCookie.value);
    
    if (!usuarioId || isNaN(usuarioId)) {
      return NextResponse.json(
        { success: false, error: 'No autorizado' },
        { status: 401 }
      );
    }

    db.prepare('DELETE FROM ingresos WHERE usuario_id = ?').run(usuarioId);
    db.prepare('DELETE FROM gastos WHERE usuario_id = ?').run(usuarioId);
    db.prepare('DELETE FROM categorias WHERE usuario_id = ?').run(usuarioId);

    return NextResponse.json({
      success: true,
      mensaje: 'Balance reiniciado correctamente'
    });
  } catch (error) {
    console.error('Error reiniciando balance:', error);
    return NextResponse.json(
      { success: false, error: 'Error al reiniciar balance' },
      { status: 500 }
    );
  }
}
