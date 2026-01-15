import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const gasto = db.prepare('SELECT * FROM gastos WHERE id = ?').get(id);

    if (!gasto) {
      return NextResponse.json(
        { success: false, error: 'Gasto no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, gasto });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Error al obtener gasto' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const { motivo, seccion, monto, fecha, tipo_pago, tipo_gasto } = await request.json();

    if (!motivo || !seccion || !monto || !fecha || !tipo_pago || !tipo_gasto) {
      return NextResponse.json(
        { success: false, error: 'Todos los campos son requeridos' },
        { status: 400 }
      );
    }

    const result = db
      .prepare('UPDATE gastos SET motivo = ?, seccion = ?, monto = ?, fecha = ?, tipo_pago = ?, tipo_gasto = ? WHERE id = ?')
      .run(motivo, seccion, parseFloat(monto), fecha, tipo_pago, tipo_gasto, id);

    if (result.changes === 0) {
      return NextResponse.json(
        { success: false, error: 'Gasto no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      mensaje: 'Gasto actualizado correctamente'
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Error al actualizar gasto' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const result = db.prepare('DELETE FROM gastos WHERE id = ?').run(id);

    if (result.changes === 0) {
      return NextResponse.json(
        { success: false, error: 'Gasto no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      mensaje: 'Gasto eliminado correctamente'
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Error al eliminar gasto' },
      { status: 500 }
    );
  }
}
