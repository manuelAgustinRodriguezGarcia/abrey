import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { getUsuarioIdFromCookies } from '@/lib/auth-server';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const usuarioId = await getUsuarioIdFromCookies();
    
    if (!usuarioId) {
      return NextResponse.json(
        { success: false, error: 'No autorizado' },
        { status: 401 }
      );
    }

    const id = parseInt(params.id);
    const gasto = db.prepare('SELECT * FROM gastos WHERE id = ? AND usuario_id = ?').get(id, usuarioId);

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
    const usuarioId = await getUsuarioIdFromCookies();
    
    if (!usuarioId) {
      return NextResponse.json(
        { success: false, error: 'No autorizado' },
        { status: 401 }
      );
    }

    const id = parseInt(params.id);
    const { motivo, seccion, monto, fecha, tipo_pago, tipo_gasto } = await request.json();

    if (!motivo || !seccion || !monto || !fecha || !tipo_pago || !tipo_gasto) {
      return NextResponse.json(
        { success: false, error: 'Todos los campos son requeridos' },
        { status: 400 }
      );
    }

    const result = db
      .prepare('UPDATE gastos SET motivo = ?, seccion = ?, monto = ?, fecha = ?, tipo_pago = ?, tipo_gasto = ? WHERE id = ? AND usuario_id = ?')
      .run(motivo, seccion, parseFloat(monto), fecha, tipo_pago, tipo_gasto, id, usuarioId);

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
    const usuarioId = await getUsuarioIdFromCookies();
    
    if (!usuarioId) {
      return NextResponse.json(
        { success: false, error: 'No autorizado' },
        { status: 401 }
      );
    }

    const id = parseInt(params.id);
    const result = db.prepare('DELETE FROM gastos WHERE id = ? AND usuario_id = ?').run(id, usuarioId);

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
