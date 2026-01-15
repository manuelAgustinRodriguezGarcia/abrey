import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { getUsuarioIdFromCookies } from '@/lib/auth-server';

export async function GET() {
  try {
    const usuarioId = await getUsuarioIdFromCookies();
    
    if (!usuarioId) {
      return NextResponse.json(
        { success: false, error: 'No autorizado' },
        { status: 401 }
      );
    }

    const ingresos = db
      .prepare('SELECT * FROM ingresos WHERE usuario_id = ? ORDER BY fecha DESC, creado_en DESC')
      .all(usuarioId);
    
    return NextResponse.json({ success: true, ingresos });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Error al obtener ingresos' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const usuarioId = await getUsuarioIdFromCookies();
    
    if (!usuarioId) {
      return NextResponse.json(
        { success: false, error: 'No autorizado' },
        { status: 401 }
      );
    }

    const { motivo, seccion, monto, fecha, tipo_pago } = await request.json();
    
    if (!motivo || !seccion || !monto || !fecha || !tipo_pago) {
      return NextResponse.json(
        { success: false, error: 'Todos los campos son requeridos' },
        { status: 400 }
      );
    }

    const result = db
      .prepare('INSERT INTO ingresos (usuario_id, motivo, seccion, monto, fecha, tipo_pago) VALUES (?, ?, ?, ?, ?, ?)')
      .run(usuarioId, motivo, seccion, parseFloat(monto), fecha, tipo_pago);

    return NextResponse.json({
      success: true,
      id: result.lastInsertRowid,
      mensaje: 'Ingreso guardado correctamente'
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Error al guardar ingreso' },
      { status: 500 }
    );
  }
}
