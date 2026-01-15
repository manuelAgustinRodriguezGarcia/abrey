import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    const ingresos = db.prepare('SELECT * FROM ingresos ORDER BY fecha DESC, creado_en DESC').all();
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
    const { motivo, seccion, monto, fecha, tipo_pago } = await request.json();
    
    if (!motivo || !seccion || !monto || !fecha || !tipo_pago) {
      return NextResponse.json(
        { success: false, error: 'Todos los campos son requeridos' },
        { status: 400 }
      );
    }

    const result = db
      .prepare('INSERT INTO ingresos (motivo, seccion, monto, fecha, tipo_pago) VALUES (?, ?, ?, ?, ?)')
      .run(motivo, seccion, parseFloat(monto), fecha, tipo_pago);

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
