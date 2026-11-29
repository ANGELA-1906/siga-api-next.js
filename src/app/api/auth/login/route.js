import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { compararPassword, generarToken } from "@/lib/auth";

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { ok: false, mensaje: "Debes ingresar email y password" },
        { status: 400 }
      );
    }

    const [rows] = await pool.query(
      "SELECT id, nombre, email, password, rol FROM usuarios WHERE email = ? LIMIT 1",
      [email.trim().toLowerCase()]
    );

    const usuario = rows[0];
    if (!usuario) {
      return NextResponse.json(
        { ok: false, mensaje: "Credenciales inválidas" },
        { status: 401 }
      );
    }

    const passwordValida = await compararPassword(password, usuario.password);
    if (!passwordValida) {
      return NextResponse.json(
        { ok: false, mensaje: "Credenciales inválidas" },
        { status: 401 }
      );
    }

    const tecnico = {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
    };

    const token = generarToken(tecnico);

    return NextResponse.json(
      {
        ok: true,
        mensaje: "Sesión iniciada correctamente",
        tecnico,
        token,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error en POST /api/auth/login:", error);
    return NextResponse.json(
      { ok: false, mensaje: "Error al iniciar sesión" },
      { status: 500 }
    );
  }
}