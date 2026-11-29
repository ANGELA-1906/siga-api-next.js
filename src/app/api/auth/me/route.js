import { NextResponse } from "next/server";
import { obtenerUsuarioAutenticado, noAutorizado } from "@/lib/auth";

export async function GET(request) {
  try {
    const tecnico = await obtenerUsuarioAutenticado(request);
    if (!tecnico) {
      return noAutorizado();
    }

    return NextResponse.json({ ok: true, tecnico }, { status: 200 });
  } catch (error) {
    console.error("Error en GET /api/auth/me:", error);
    return NextResponse.json(
      { ok: false, mensaje: "Error al consultar el perfil" },
      { status: 500 }
    );
  }
}