import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const ingreso = db.prepare('SELECT * FROM ingresos WHERE id = ?').get(id);

    if (!ingreso) {
      return NextResponse.json(
        { success: false, error: 'Ingreso no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, ingreso });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Error al obtener ingreso' },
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
    const { motivo, seccion, monto, fecha, tipo_pago } = await request.json();

    if (!motivo || !seccion || !monto || !fecha || !tipo_pago) {
      return NextResponse.json(
        { success: false, error: 'Todos los campos son requeridos' },
        { status: 400 }
      );
    }

    const result = db
      .prepare('UPDATE ingresos SET motivo = ?, seccion = ?, monto = ?, fecha = ?, tipo_pago = ? WHERE id = ?')
      .run(motivo, seccion, parseFloat(monto), fecha, tipo_pago, id);

    if (result.changes === 0) {
      return NextResponse.json(
        { success: false, error: 'Ingreso no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      mensaje: 'Ingreso actualizado correctamente'
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Error al actualizar ingreso' },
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
    const result = db.prepare('DELETE FROM ingresos WHERE id = ?').run(id);

    if (result.changes === 0) {
      return NextResponse.json(
        { success: false, error: 'Ingreso no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      mensaje: 'Ingreso eliminado correctamente'
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Error al eliminar ingreso' },
      { status: 500 }
    );
  }
}
