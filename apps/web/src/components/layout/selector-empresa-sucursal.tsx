import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Building2 } from "lucide-react";
import type { SucursalDetalle } from "@contable/shared";
import { navegar } from "@/app/navegacion";
import { Alert } from "@/components/ui/alert";
import { NativeSelect } from "@/components/ui/native-select";
import { mensajeDeError } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { sucursalesQuery } from "@/modules/organizacion/sucursales/sucursales-api";
import { empresasDisponiblesQuery } from "@/modules/organizacion/empresa/empresas-disponibles-api";
import { guardarUltimaSeleccion, leerUltimaSeleccion } from "./ultima-seleccion";

interface SelectorEmpresaSucursalProps {
  empresaId: string;
  ruta: string;
  sucursalId?: string;
  onCambiarSucursal: (sucursalId: string) => void;
}

function sucursalInicial(sucursales: readonly SucursalDetalle[]): string {
  return (
    sucursales.find((sucursal) => sucursal.activa && sucursal.esMatriz)?.id ??
    sucursales.find((sucursal) => sucursal.activa)?.id ??
    ""
  );
}

/** Selector de empresa y sucursal activa del encabezado (S1-T51, HU-09). */
export function SelectorEmpresaSucursal({
  empresaId,
  ruta,
  sucursalId,
  onCambiarSucursal,
}: SelectorEmpresaSucursalProps) {
  const { t } = useTranslation("layout");
  const empresas = useQuery(empresasDisponiblesQuery());
  const sucursales = useQuery(sucursalesQuery(empresaId));
  const [sucursalElegida, setSucursalElegida] = useState("");
  const sucursalesActivas = useMemo(
    () => (sucursales.data ?? []).filter((sucursal) => sucursal.activa),
    [sucursales.data],
  );
  const [ultimaSeleccion, setUltimaSeleccion] = useState(leerUltimaSeleccion);
  const [abierto, setAbierto] = useState(false);
  const contenedor = useRef<HTMLDivElement>(null);

  // Se cierra al pulsar fuera o con Escape
  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: MouseEvent) => {
      if (!contenedor.current?.contains(e.target as Node)) setAbierto(false);
    };
    const escape = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    document.addEventListener("mousedown", fuera);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", fuera);
      document.removeEventListener("keydown", escape);
    };
  }, [abierto]);
  const sucursalActual =
    sucursalesActivas.find((sucursal) => sucursal.id === sucursalId)?.id ??
    sucursalesActivas.find((sucursal) => sucursal.id === sucursalElegida)?.id ??
    (ultimaSeleccion?.empresaId === empresaId
      ? sucursalesActivas.find((sucursal) => sucursal.id === ultimaSeleccion.sucursalId)?.id
      : undefined) ??
    sucursalInicial(sucursalesActivas);

  useEffect(() => {
    if (!empresaId || !sucursalActual) return;
    guardarUltimaSeleccion({ empresaId, sucursalId: sucursalActual });
    if (sucursalActual !== sucursalId) onCambiarSucursal(sucursalActual);
  }, [empresaId, sucursalActual, sucursalId, onCambiarSucursal]);

  function cambiarEmpresa(nuevaEmpresaId: string) {
    if (!nuevaEmpresaId || nuevaEmpresaId === empresaId) return;
    const seleccion = { empresaId: nuevaEmpresaId, sucursalId: null };
    setUltimaSeleccion(seleccion);
    guardarUltimaSeleccion(seleccion);
    const partes = ruta.split("/").filter(Boolean);
    const subruta = partes.slice(2).join("/");
    const destino = `/empresas/${encodeURIComponent(nuevaEmpresaId)}${subruta ? `/${subruta}` : ""}`;
    navegar(destino);
  }

  const empresaActual = empresas.data?.find((e) => e.id === empresaId)?.nombre ?? "";
  const sucursalNombre = sucursalesActivas.find((s) => s.id === sucursalActual)?.nombre ?? "";
  const resumen = [empresaActual, sucursalNombre].filter(Boolean).join(" · ");

  return (
    <div ref={contenedor} className="relative flex min-w-0 items-center">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={abierto}
        aria-label={t("selector.contexto")}
        onClick={() => setAbierto((a) => !a)}
        className="inline-flex h-10 max-w-[18rem] min-w-0 items-center gap-2 rounded-full border border-border bg-card px-3.5 text-xs text-foreground outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-sm"
      >
        <Building2 aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
        <span className="truncate">{resumen || t("selector.contexto")}</span>
      </button>
      {/* Los selectores siguen en el documento (cerrados con la clase hidden) para que se puedan usar y probar */}
      <div
        className={`absolute top-full right-0 z-50 mt-2 w-72 gap-3 rounded-xl border border-border bg-popover p-3 shadow-lg ${
          abierto ? "grid" : "hidden"
        }`}
      >
        <NativeSelect
          aria-label={t("selector.empresa")}
          className="w-full text-sm"
          value={empresaId}
          disabled={empresas.isPending || empresas.isError || empresas.data?.length === 0}
          onChange={(evento) => cambiarEmpresa(evento.currentTarget.value)}
        >
          {empresas.isPending && <option value={empresaId}>{t("selector.cargandoEmpresas")}</option>}
          {empresas.isError && <option value={empresaId}>{t("selector.errorEmpresas")}</option>}
          {empresas.data?.length === 0 && <option value={empresaId}>{t("selector.sinEmpresas")}</option>}
          {empresas.data?.map((empresa) => (
            <option key={empresa.id} value={empresa.id}>
              {empresa.esDemostracion ? `${empresa.nombre} (${t("selector.demostracion")})` : empresa.nombre}
            </option>
          ))}
        </NativeSelect>

        <NativeSelect
          aria-label={t("selector.sucursal")}
          className="w-full text-sm"
          value={sucursalActual}
          disabled={sucursales.isPending || sucursales.isError || sucursalesActivas.length === 0}
          onChange={(evento) => {
            const id = evento.currentTarget.value;
            setSucursalElegida(id);
            const seleccion = { empresaId, sucursalId: id };
            setUltimaSeleccion(seleccion);
            guardarUltimaSeleccion(seleccion);
            onCambiarSucursal(id);
          }}
        >
          {sucursales.isPending && <option value="">{t("selector.cargandoSucursales")}</option>}
          {sucursales.isError && <option value="">{t("selector.errorSucursales")}</option>}
          {sucursalesActivas.length === 0 && !sucursales.isPending && !sucursales.isError && (
            <option value="">{t("selector.sinSucursales")}</option>
          )}
          {sucursalesActivas.map((sucursal) => (
            <option key={sucursal.id} value={sucursal.id}>
              {sucursal.nombre}
            </option>
          ))}
        </NativeSelect>
      </div>

      {(empresas.isError || sucursales.isError) && (
        <Alert variant="error" className="sr-only" role="alert">
          {empresas.isError ? `${t("selector.errorEmpresas")}: ${mensajeDeError(empresas.error)}` : null}
          {sucursales.isError
            ? `${t("selector.errorSucursales")}: ${mensajeDeError(sucursales.error)}`
            : null}
        </Alert>
      )}
    </div>
  );
}
