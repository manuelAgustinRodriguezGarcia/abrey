import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    const datos = db.prepare('SELECT * FROM datos ORDER BY creado_en DESC').all();
    return NextResponse.json({ success: true, datos });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Error al obtener datos' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { valor } = await request.json();
    
    if (!valor || typeof valor !== 'string') {
      return NextResponse.json(
        { success: false, error: 'El valor debe ser un string' },
        { status: 400 }
      );
    }

    const result = db
      .prepare('INSERT INTO datos (valor) VALUES (?)')
      .run(valor);

    return NextResponse.json({
      success: true,
      id: result.lastInsertRowid,
      mensaje: 'Dato guardado correctamente'
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Error al guardar dato' },
      { status: 500 }
    );
  }
}

