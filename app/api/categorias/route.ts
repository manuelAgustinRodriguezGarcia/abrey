import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    const categorias = db.prepare('SELECT * FROM categorias ORDER BY creado_en DESC').all();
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
    const { nombre, icono } = await request.json();
    
    if (!nombre || !icono) {
      return NextResponse.json(
        { success: false, error: 'Todos los campos son requeridos' },
        { status: 400 }
      );
    }

    const result = db
      .prepare('INSERT INTO categorias (nombre, icono) VALUES (?, ?)')
      .run(nombre, icono);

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
