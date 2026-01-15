import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const { nombre, apellido, email, password } = await request.json();
    
    if (!nombre || !apellido || !email || !password) {
      return NextResponse.json(
        { success: false, error: 'Todos los campos son requeridos' },
        { status: 400 }
      );
    }

    const usuarioExistente = db.prepare('SELECT * FROM usuarios WHERE email = ?').get(email);
    
    if (usuarioExistente) {
      return NextResponse.json(
        { success: false, error: 'El email ya está registrado' },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = db
      .prepare('INSERT INTO usuarios (nombre, apellido, email, password) VALUES (?, ?, ?, ?)')
      .run(nombre, apellido, email, hashedPassword);

    return NextResponse.json({
      success: true,
      userId: result.lastInsertRowid,
      mensaje: 'Usuario registrado correctamente'
    });
  } catch (error) {
    console.error('Error en registro:', error);
    return NextResponse.json(
      { success: false, error: 'Error al registrar usuario' },
      { status: 500 }
    );
  }
}
