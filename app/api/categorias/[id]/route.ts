import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { getUsuarioIdFromCookies } from '@/lib/auth-server';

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
    const result = db.prepare('DELETE FROM categorias WHERE id = ? AND usuario_id = ?').run(id, usuarioId);

    if (result.changes === 0) {
      return NextResponse.json(
        { success: false, error: 'Categoría no encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      mensaje: 'Categoría eliminada correctamente'
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Error al eliminar categoría' },
      { status: 500 }
    );
  }
}
