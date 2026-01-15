import Database from 'better-sqlite3';
import { join } from 'path';

const dbPath = join(process.cwd(), 'data.db');
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS ingresos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    motivo TEXT NOT NULL,
    seccion TEXT NOT NULL,
    monto REAL NOT NULL,
    fecha TEXT NOT NULL,
    tipo_pago TEXT NOT NULL,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS gastos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    motivo TEXT NOT NULL,
    seccion TEXT NOT NULL,
    monto REAL NOT NULL,
    fecha TEXT NOT NULL,
    tipo_pago TEXT NOT NULL,
    tipo_gasto TEXT NOT NULL,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS categorias (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    nombre TEXT NOT NULL,
    icono TEXT NOT NULL,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
  )
`);

try {
  const ingresosTable = db.prepare("PRAGMA table_info(ingresos)").all();
  const hasUsuarioId = ingresosTable.some((col: any) => col.name === 'usuario_id');
  if (!hasUsuarioId) {
    db.exec(`ALTER TABLE ingresos ADD COLUMN usuario_id INTEGER`);
  }
} catch (e) {
  console.error('Error agregando usuario_id a ingresos:', e);
}

try {
  const gastosTable = db.prepare("PRAGMA table_info(gastos)").all();
  const hasUsuarioId = gastosTable.some((col: any) => col.name === 'usuario_id');
  if (!hasUsuarioId) {
    db.exec(`ALTER TABLE gastos ADD COLUMN usuario_id INTEGER`);
  }
} catch (e) {
  console.error('Error agregando usuario_id a gastos:', e);
}

try {
  const categoriasTable = db.prepare("PRAGMA table_info(categorias)").all();
  const hasUsuarioId = categoriasTable.some((col: any) => col.name === 'usuario_id');
  if (!hasUsuarioId) {
    db.exec(`ALTER TABLE categorias ADD COLUMN usuario_id INTEGER`);
  }
} catch (e) {
  console.error('Error agregando usuario_id a categorias:', e);
}

db.exec(`
  CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    apellido TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

export default db;

