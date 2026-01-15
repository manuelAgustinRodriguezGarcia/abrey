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

    const categorias = db
      .prepare('SELECT * FROM categorias WHERE usuario_id = ? ORDER BY creado_en DESC')
      .all(usuarioId);
    
    return NextResponse.json({ success: true, categorias });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Error al obtener categorías' },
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

    const { nombre, icono } = await request.json();
    
    if (!nombre || !icono) {
      return NextResponse.json(
        { success: false, error: 'Todos los campos son requeridos' },
        { status: 400 }
      );
    }

    const result = db
      .prepare('INSERT INTO categorias (usuario_id, nombre, icono) VALUES (?, ?, ?)')
      .run(usuarioId, nombre, icono);

    return NextResponse.json({
      success: true,
      id: result.lastInsertRowid,
      mensaje: 'Categoría guardada correctamente'
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Error al guardar categoría' },
      { status: 500 }
    );
  }
}
