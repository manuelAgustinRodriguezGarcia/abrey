import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    const gastos = db.prepare('SELECT * FROM gastos ORDER BY fecha DESC, creado_en DESC').all();
    return NextResponse.json({ success: true, gastos });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Error al obtener gastos' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { motivo, seccion, monto, fecha, tipo_pago, tipo_gasto } = await request.json();
    
    if (!motivo || !seccion || !monto || !fecha || !tipo_pago || !tipo_gasto) {
      return NextResponse.json(
        { success: false, error: 'Todos los campos son requeridos' },
        { status: 400 }
      );
    }

    const result = db
      .prepare('INSERT INTO gastos (motivo, seccion, monto, fecha, tipo_pago, tipo_gasto) VALUES (?, ?, ?, ?, ?, ?)')
      .run(motivo, seccion, parseFloat(monto), fecha, tipo_pago, tipo_gasto);

    return NextResponse.json({
      success: true,
      id: result.lastInsertRowid,
      mensaje: 'Gasto guardado correctamente'
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Error al guardar gasto' },
      { status: 500 }
    );
  }
}
