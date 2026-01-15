import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const dato = db.prepare('SELECT * FROM datos WHERE id = ?').get(id);

    if (!dato) {
      return NextResponse.json(
        { success: false, error: 'Dato no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, dato });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Error al obtener dato' },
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
    const { valor } = await request.json();

    if (!valor || typeof valor !== 'string') {
      return NextResponse.json(
        { success: false, error: 'El valor debe ser un string' },
        { status: 400 }
      );
    }

    const result = db
      .prepare('UPDATE datos SET valor = ? WHERE id = ?')
      .run(valor, id);

    if (result.changes === 0) {
      return NextResponse.json(
        { success: false, error: 'Dato no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      mensaje: 'Dato actualizado correctamente'
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Error al actualizar dato' },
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
    const result = db.prepare('DELETE FROM datos WHERE id = ?').run(id);

    if (result.changes === 0) {
      return NextResponse.json(
        { success: false, error: 'Dato no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      mensaje: 'Dato eliminado correctamente'
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Error al eliminar dato' },
      { status: 500 }
    );
  }
}

