import type { Role } from "@/lib/types";
import {
  IconChart,
  IconHome,
  IconPlus,
  IconReceipt,
  IconSettings,
} from "@/components/ui/icons";

export type ViewId =
  | "resumen"
  | "movimientos"
  | "registrar"
  | "metricas"
  | "config";

export interface NavItem {
  id: ViewId;
  label: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  roles: Role[];
  /** Acción principal (botón central elevado en móvil). */
  primary?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { id: "resumen", label: "Resumen", icon: IconHome, roles: ["admin", "conductor"] },
  { id: "movimientos", label: "Movimientos", icon: IconReceipt, roles: ["admin", "conductor"] },
  { id: "registrar", label: "Registrar", icon: IconPlus, roles: ["admin", "conductor"], primary: true },
  { id: "metricas", label: "Métricas", icon: IconChart, roles: ["admin"] },
  { id: "config", label: "Ajustes", icon: IconSettings, roles: ["admin"] },
];

export interface ViewProps {
  onNavigate: (view: ViewId) => void;
}
