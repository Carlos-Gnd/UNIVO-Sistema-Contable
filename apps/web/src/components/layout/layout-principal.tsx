import { useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { useAtajosMenu } from "./atajos";
import { ChipPeriodo } from "./chip-periodo";
import { MenuCuenta } from "./cuenta";
import { SinAcceso } from "./sin-acceso";
import { NOMBRE_ROL, tienePermiso } from "@/modules/organizacion/permisos/index";
import { PermisosContext } from "@/modules/organizacion/permisos/contexto";
import { Encabezado } from "./encabezado";
import { MenuPrincipal } from "./menu-principal";
import { gruposVisibles, opcionActiva, permisoDeRuta } from "./opciones-menu";
import { ContextoSucursalActiva, type SucursalActiva } from "./contexto-sucursal";
import { SelectorEmpresaSucursal } from "./selector-empresa-sucursal";
import { useTranslation } from "react-i18next";

interface LayoutPrincipalProps {
  /** Ruta actual, para la ubicación del encabezado y la opción resaltada del menú */
  ruta: string;
  /** Empresa activa; sin ella el menú no tiene opciones (por ejemplo, al registrar la primera empresa) */
  empresaId?: string;
  children: ReactNode;
}

/**
 * Estructura común de las pantallas del sistema, según el prototipo de interfaz (S1-T26, HU-04): encabezado con
 * el botón del menú principal y la ubicación, contenido y pie con la versión.
 * Adaptable (S1-T27), con los mismos cortes del prototipo: el menú muestra sus grupos en tres columnas en
 * computadora (desde 1024 px), dos en tableta y una en celular, donde ocupa todo el ancho, el encabezado es más
 * bajo, la ubicación solo muestra la pantalla actual y se oculta la ayuda de teclado.
 * Con empresa, debe usarse dentro de <PermisosProvider>: el menú solo muestra las opciones permitidas.
 */
export function LayoutPrincipal({ ruta, empresaId, children }: LayoutPrincipalProps) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [sucursalSeleccionada, setSucursalSeleccionada] = useState<SucursalActiva | null>(null);
  const cerrarMenu = useCallback(() => setMenuAbierto(false), []);
  useAtajosMenu(menuAbierto, setMenuAbierto);

  const permisos = useContext(PermisosContext);
  const requerido = empresaId ? permisoDeRuta(ruta, empresaId) : null;
  const sinAcceso =
    empresaId !== undefined &&
    requerido !== null &&
    permisos?.estado === "listo" &&
    !tienePermiso(permisos.permisos, requerido);

  const { t } = useTranslation("layout");
  const { t: tComun } = useTranslation("comun");

  // La ubicación no depende de permisos: si el usuario está en la pantalla, es la suya
  const activa = useMemo(
    () => (empresaId ? opcionActiva(ruta, gruposVisibles(empresaId, { t })) : null),
    [ruta, empresaId, t],
  );
  const ubicacion = activa ? [activa.grupo.titulo, activa.opcion.etiqueta] : [tComun("marca")];
  const sucursalActiva = sucursalSeleccionada?.empresaId === empresaId ? sucursalSeleccionada : null;
  const cambiarSucursal = useCallback(
    (sucursalId: string) => {
      if (empresaId) setSucursalSeleccionada({ empresaId, sucursalId });
    },
    [empresaId],
  );

  return (
    <ContextoSucursalActiva.Provider value={sucursalActiva}>
      {/* No modal: el botón del encabezado queda activo para cerrar el menú, como en el prototipo */}
      <DialogPrimitive.Root open={menuAbierto} onOpenChange={setMenuAbierto} modal={false}>
        <div className="layout-principal flex min-h-screen flex-1 flex-col">
          <Encabezado ubicacion={ubicacion} menuAbierto={menuAbierto}>
            {empresaId && (
              <SelectorEmpresaSucursal
                empresaId={empresaId}
                ruta={ruta}
                sucursalId={sucursalActiva?.sucursalId}
                onCambiarSucursal={cambiarSucursal}
              />
            )}
            {empresaId && <ChipPeriodo empresaId={empresaId} />}
            <MenuCuenta />
          </Encabezado>
          <MenuPrincipal idActiva={activa?.opcion.id} empresaId={empresaId} onNavegar={cerrarMenu} />
          <main className="pantalla-modulo flex-1">
            {sinAcceso && empresaId ? (
              <SinAcceso empresaId={empresaId} rol={permisos?.rol ? NOMBRE_ROL[permisos.rol] : null} />
            ) : (
              children
            )}
          </main>
          <footer className="app-footer">{tComun("pie", { version: __APP_VERSION__ })}</footer>
        </div>
      </DialogPrimitive.Root>
    </ContextoSucursalActiva.Provider>
  );
}
