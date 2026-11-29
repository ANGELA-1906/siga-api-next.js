import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { encriptarPassword, generarToken } from "@/lib/auth";

export async function POST(request) {
  try {
    const body = await request.json();
    const { nombre, email, password, rol = "tecnico" } = body;

    if (!nombre || !email || !password) {
      return NextResponse.json(
        { ok: false, mensaje: "Los campos nombre, email y password son obligatorios" },
        { status: 400 }
      );
    }

    const rolesPermitidos = ["tecnico", "admin", "usuario"];
    const rolFinal = rolesPermitidos.includes(rol) ? rol : "tecnico";

    const [existente] = await pool.query(
      "SELECT id FROM usuarios WHERE email = ? LIMIT 1",
      [email.trim().toLowerCase()]
    );

    if (existente.length > 0) {
      return NextResponse.json(
        { ok: false, mensaje: "Ya existe un usuario registrado con ese correo" },
        { status: 409 }
      );
    }

    const passwordHash = await encriptarPassword(password);

    const [result] = await pool.query(
      "INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)",
      [nombre.trim(), email.trim().toLowerCase(), passwordHash, rolFinal]
    );

    const usuarioCreado = {
      id: result.insertId,
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      rol: rolFinal,
    };

    const token = generarToken(usuarioCreado);

    return NextResponse.json(
      {
        ok: true,
        mensaje: "Usuario registrado correctamente",
        usuario: usuarioCreado,
        token,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error en POST /api/auth/register:", error);
    return NextResponse.json(
      { ok: false, mensaje: "Error al registrar el usuario" },
      { status: 500 }
    );
  }
}