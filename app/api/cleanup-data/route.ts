import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function POST() {
  try {
    const ingresosSinUsuario = db.prepare('DELETE FROM ingresos WHERE usuario_id IS NULL').run();
    const gastosSinUsuario = db.prepare('DELETE FROM gastos WHERE usuario_id IS NULL').run();
    const categoriasSinUsuario = db.prepare('DELETE FROM categorias WHERE usuario_id IS NULL').run();

    return NextResponse.json({
      success: true,
      mensaje: 'Datos antiguos eliminados correctamente',
      eliminados: {
        ingresos: ingresosSinUsuario.changes,
        gastos: gastosSinUsuario.changes,
        categorias: categoriasSinUsuario.changes
      }
    });
  } catch (error) {
    console.error('Error limpiando datos:', error);
    return NextResponse.json(
      { success: false, error: 'Error al limpiar datos' },
      { status: 500 }
    );
  }
}
