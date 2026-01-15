import { NextResponse } from 'next/server';

export async function POST() {
  const response = NextResponse.json({
    success: true,
    mensaje: 'Sesión cerrada correctamente'
  });

  response.cookies.delete('usuario_id');

  return response;
}
