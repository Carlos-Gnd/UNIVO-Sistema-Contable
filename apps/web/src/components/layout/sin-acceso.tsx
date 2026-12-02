import { ShieldOff } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Enlace } from "@/components/enlace";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/** Pantalla que ve quien abre una opción para la que su rol no tiene permiso (prototipo: «sin acceso»). */
export function SinAcceso({ empresaId, rol }: { empresaId: string; rol: string | null }) {
  const { t } = useTranslation("layout");
  return (
    <div className="mx-auto grid w-full max-w-[520px] px-4 pt-16">
      <Card role="alert" className="grid justify-items-center gap-3 p-8 text-center">
        <span className="grid size-12 place-items-center rounded-xl bg-secondary">
          <ShieldOff aria-hidden="true" className="size-5" />
        </span>
        <h1 className="text-lg font-semibold">{t("sinAcceso.titulo")}</h1>
        <p className="text-sm text-muted-foreground">
          {rol ? t("sinAcceso.conRol", { rol }) : t("sinAcceso.sinRol")} {t("sinAcceso.pedir")}
        </p>
        <Button asChild className="mt-2 h-11 rounded-full px-6">
          <Enlace href={`/empresas/${encodeURIComponent(empresaId)}/tablero`}>
            {t("sinAcceso.irAlTablero")}
          </Enlace>
        </Button>
      </Card>
    </div>
  );
}
