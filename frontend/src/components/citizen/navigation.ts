import { AlertTriangle, FileText, LayoutDashboard, MapPin } from "lucide-react";

export type View = "home" | "report" | "reports" | "map";

export interface NavItem<V extends string> {
  id: V;
  label: string;
  shortLabel: string;
  icon: typeof MapPin;
}

export const navItems: NavItem<View>[] = [
  { id: "home", label: "Tableau de bord", shortLabel: "Accueil", icon: LayoutDashboard },
  { id: "report", label: "Signaler un vol", shortLabel: "Signaler", icon: AlertTriangle },
  { id: "reports", label: "Mes signalements", shortLabel: "Dossiers", icon: FileText },
  { id: "map", label: "Carte", shortLabel: "Carte", icon: MapPin },
];
