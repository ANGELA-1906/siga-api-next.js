import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { obtenerUsuarioAutenticado, noAutorizado } from "@/lib/auth";

// GET /api/dashboard/resumen
export async function GET(request) {
  try {
    const tecnico = await obtenerUsuarioAutenticado(request);
    if (!tecnico) {
      return noAutorizado();
    }

    const [[activosHoy]] = await pool.query(
      `SELECT COUNT(*) AS total_hoy
       FROM activos
       WHERE DATE(registrado_en) = CURDATE()`
    );

    const [ultimoActivoRows] = await pool.query(
      `SELECT id, codigo, nombre, registrado_en
       FROM activos
       ORDER BY registrado_en DESC, id DESC
       LIMIT 1`
    );

    const [[reportesPendientes]] = await pool.query(
      `SELECT
         SUM(CASE WHEN severidad = 'critico' THEN 1 ELSE 0 END) AS criticos,
         SUM(CASE WHEN severidad = 'moderado' THEN 1 ELSE 0 END) AS moderados,
         COUNT(*) AS total_pendientes
       FROM reportes_dano
       WHERE estado = 'pendiente'`
    );

    const [[escaneosHoy]] = await pool.query(
      `SELECT
         COUNT(*) AS total_escaneos,
         ROUND(COALESCE(AVG(duracion_seg), 0), 1) AS tiempo_promedio_seg
       FROM escaneos_qr
       WHERE DATE(escaneado_en) = CURDATE()`
    );

    const [[mantenimientosSemana]] = await pool.query(
      `SELECT
         SUM(CASE WHEN tipo = 'preventivo' THEN 1 ELSE 0 END) AS preventivos,
         SUM(CASE WHEN tipo = 'correctivo' THEN 1 ELSE 0 END) AS correctivos,
         COUNT(*) AS total_semana
       FROM mantenimientos
       WHERE YEARWEEK(fecha_programada, 1) = YEARWEEK(CURDATE(), 1)`
    );

    const ultimo = ultimoActivoRows[0] || null;

    return NextResponse.json(
      {
        ok: true,
        tecnico: {
          id: tecnico.id,
          nombre: tecnico.nombre,
          email: tecnico.email,
          rol: tecnico.rol,
        },
        resumen: {
          activosRegistradosHoy: {
            total: Number(activosHoy.total_hoy || 0),
            ultimo: ultimo
              ? `${ultimo.nombre} #${ultimo.codigo}`
              : "Sin registros recientes",
          },
          reportesDanioPendientes: {
            total: Number(reportesPendientes.total_pendientes || 0),
            criticos: Number(reportesPendientes.criticos || 0),
            moderados: Number(reportesPendientes.moderados || 0),
          },
          escaneosQrHoy: {
            total: Number(escaneosHoy.total_escaneos || 0),
            tiempoPromedioSeg: Number(escaneosHoy.tiempo_promedio_seg || 0),
          },
          mantenimientosEstaSemana: {
            total: Number(mantenimientosSemana.total_semana || 0),
            preventivos: Number(mantenimientosSemana.preventivos || 0),
            correctivos: Number(mantenimientosSemana.correctivos || 0),
          },
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error en GET /api/dashboard/resumen:", error);
    return NextResponse.json(
      { ok: false, mensaje: "Error al cargar el resumen del dashboard" },
      { status: 500 }
    );
  }
}