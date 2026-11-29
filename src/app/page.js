"use client";

import { useState } from "react";

export default function DashboardPage() {
  const [seccionActiva, setSeccionActiva] = useState("RESUMEN");
  const [token, setToken] = useState("");
  const [tecnico, setTecnico] = useState(null);
  const [resumen, setResumen] = useState({
    activosHoy: { total: 0, ultimo: "Sin registros recientes" },
    reportesPendientes: { criticos: 0, moderados: 0 },
    escaneosQrHoy: { tiempoPromedio: "0.0s" },
    mantenimientosSemana: { preventivos: 0, correctivos: 0 },
  });
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState("");

  async function activarSesionConToken(e) {
    e.preventDefault();
    if (!token.trim()) {
      setMensaje("Ingresa el token JWT obtenido en /api/auth/login para activar al técnico.");
      return;
    }

    setCargando(true);
    setMensaje("");

    try {
      const res = await fetch("/api/dashboard/resumen", {
        headers: {
          Authorization: `Bearer ${token.trim()}`,
        },
      });
      const data = await res.json();

      if (!res.ok) {
        setTecnico(null);
        setMensaje(data.mensaje || "No se pudo validar el token.");
        return;
      }

      setTecnico(data.tecnico);
      if (data.resumen) {
        setResumen({
          activosHoy: {
            total: data.resumen.activosRegistradosHoy?.total ?? 0,
            ultimo: data.resumen.activosRegistradosHoy?.ultimo ?? "Sin registros recientes",
          },
          reportesPendientes: {
            criticos: data.resumen.reportesDanioPendientes?.criticos ?? 0,
            moderados: data.resumen.reportesDanioPendientes?.moderados ?? 0,
          },
          escaneosQrHoy: {
            tiempoPromedio: `${data.resumen.escaneosQrHoy?.tiempoPromedioSeg ?? 0}s`,
          },
          mantenimientosSemana: {
            preventivos: data.resumen.mantenimientosEstaSemana?.preventivos ?? 0,
            correctivos: data.resumen.mantenimientosEstaSemana?.correctivos ?? 0,
          },
        });
      }
    } catch {
      setMensaje("Error de conexión con /api/dashboard/resumen.");
    } finally {
      setCargando(false);
    }
  }

  function cerrarSesion() {
    setTecnico(null);
    setToken("");
    setMensaje("");
  }

  const btnRojo = {
    backgroundColor: "#d3203b",
    color: "#ffffff",
    border: "none",
    padding: "12px 24px",
    fontWeight: 700,
    fontSize: "13px",
    letterSpacing: "0.04em",
    cursor: "pointer",
    textTransform: "uppercase",
    borderRadius: "2px",
  };

  const tarjetaStyle = {
    border: "1.5px solid #4b5563",
    backgroundColor: "#ffffff",
    padding: "16px 18px",
    minHeight: "110px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-start",
    gap: "8px",
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        backgroundColor: "#ffffff",
        color: "#111827",
        fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
        padding: "24px 36px 40px",
      }}
    >
      {/* Barra superior estilo ventana */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: "13px",
          color: "#1f2937",
          marginBottom: "12px",
        }}
      >
        <span>Sistema Integral de Activos - Dashboard</span>
        <span style={{ fontSize: "12px", color: "#6b7280" }}>
          Sección activa: <strong>{seccionActiva}</strong>
        </span>
      </div>

      {/* Encabezado BIENVENIDO + recuadro del técnico (se activa al ingresar) */}
      <header style={{ textAlign: "center", marginBottom: "24px" }}>
        <h1
          style={{
            margin: "0 0 12px 0",
            fontSize: "24px",
            fontWeight: 800,
            letterSpacing: "0.03em",
            textTransform: "uppercase",
          }}
        >
          BIENVENIDO:
        </h1>

        <div
          style={{
            display: "inline-block",
            minWidth: "360px",
            maxWidth: "100%",
            border: "1.5px solid #374151",
            padding: "12px 28px",
            fontSize: "18px",
            fontWeight: 700,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            backgroundColor: tecnico ? "#fff5f7" : "#f9fafb",
            color: tecnico ? "#111827" : "#6b7280",
          }}
        >
          {tecnico ? tecnico.nombre : "TÉCNICO NO AUTENTICADO"}
        </div>

        {/* Activación de sesión con el token JWT del técnico */}
        <form
          onSubmit={activarSesionConToken}
          style={{
            marginTop: "14px",
            display: "flex",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: "8px",
          }}
        >
          {!tecnico ? (
            <>
              <input
                type="password"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Pega aquí el token JWT del técnico..."
                style={{
                  padding: "8px 12px",
                  border: "1px solid #9ca3af",
                  borderRadius: "2px",
                  minWidth: "280px",
                  fontSize: "13px",
                }}
              />
              <button
                type="submit"
                disabled={cargando}
                style={{ ...btnRojo, padding: "8px 16px" }}
              >
                {cargando ? "Validando..." : "Ingresar técnico"}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={cerrarSesion}
              style={{
                padding: "7px 14px",
                border: "1px solid #9ca3af",
                backgroundColor: "#ffffff",
                color: "#111827",
                fontSize: "12px",
                fontWeight: 600,
                cursor: "pointer",
                borderRadius: "2px",
              }}
            >
              Cerrar sesión ({tecnico.email})
            </button>
          )}
        </form>

        {mensaje && (
          <p style={{ marginTop: "8px", fontSize: "13px", color: "#b91c1c" }}>
            {mensaje}
          </p>
        )}
      </header>

      {/* Fila de acción superior derecha: + NUEVO REPORTE */}
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          marginBottom: "10px",
        }}
      >
        <button
          type="button"
          onClick={() => setSeccionActiva("NUEVO REPORTE")}
          style={{ ...btnRojo, minWidth: "220px" }}
        >
          + NUEVO REPORTE
        </button>
      </div>

      {/* Zona principal: Menú lateral izquierdo + Cuadrícula 2x2 de tarjetas */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "180px 1fr",
          gap: "28px",
          alignItems: "start",
        }}
      >
        {/* Botones laterales izquierdos */}
        <nav style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          {["RESUMEN", "ACTIVOS", "REPORTES"].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setSeccionActiva(item)}
              style={{
                ...btnRojo,
                width: "100%",
                outline: seccionActiva === item ? "2px solid #111827" : "none",
              }}
            >
              {item}
            </button>
          ))}
        </nav>

        {/* Cuadrícula 2x2 de indicadores */}
        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "22px",
          }}
        >
          <div style={tarjetaStyle}>
            <div style={{ fontWeight: 700, fontSize: "16px" }}>
              Activos registrados hoy ({resumen.activosHoy.total})
            </div>
            <div style={{ fontSize: "15px", color: "#374151" }}>
              Último: {resumen.activosHoy.ultimo}
            </div>
          </div>

          <div style={tarjetaStyle}>
            <div style={{ fontWeight: 700, fontSize: "16px" }}>
              Reportes de daño pendientes
            </div>
            <div style={{ fontSize: "15px", color: "#374151" }}>
              {resumen.reportesPendientes.criticos} críticos ·{" "}
              {resumen.reportesPendientes.moderados} moderados
            </div>
          </div>

          <div style={tarjetaStyle}>
            <div style={{ fontWeight: 700, fontSize: "16px" }}>
              Escaneos QR hoy
            </div>
            <div style={{ fontSize: "15px", color: "#374151" }}>
              Tiempo promedio: {resumen.escaneosQrHoy.tiempoPromedio}
            </div>
          </div>

          <div style={tarjetaStyle}>
            <div style={{ fontWeight: 700, fontSize: "16px" }}>
              Mant. programados esta semana
            </div>
            <div style={{ fontSize: "15px", color: "#374151" }}>
              {resumen.mantenimientosSemana.preventivos} preventivos ·{" "}
              {resumen.mantenimientosSemana.correctivos} correctivos
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}