import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";
import pool from "./db";

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? "2h";

export async function encriptarPassword(password) {
  return bcrypt.hash(password, 10);
}

export async function compararPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

export function generarToken(usuario) {
  return jwt.sign(
    { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

export function obtenerUsuarioDelToken(request) {
  const authHeader = request.headers.get("authorization") ?? "";
  const [tipo, token] = authHeader.split(" ");
  if (tipo !== "Bearer" || !token) return null;

  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export async function obtenerUsuarioAutenticado(request) {
  const payload = obtenerUsuarioDelToken(request);
  if (!payload) return null;

  const [rows] = await pool.query(
    "SELECT id, nombre, email, rol FROM usuarios WHERE id = ? LIMIT 1",
    [payload.id]
  );
  return rows[0] ?? null;
}

export function noAutorizado(mensaje = "Token no enviado, inválido o expirado") {
  return NextResponse.json({ ok: false, mensaje }, { status: 401 });
}

export function prohibido(mensaje = "No tienes permisos para realizar esta acción") {
  return NextResponse.json({ ok: false, mensaje }, { status: 403 });
}