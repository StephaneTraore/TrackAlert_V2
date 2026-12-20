import type { ComponentType, SVGProps } from "react";
import { Bike, Car, HelpCircle } from "lucide-react";
import type { Notification, TheftReport } from "@/types";
import MotoIcon from "./MotoIcon";

export type ReportStatus = TheftReport["status"];

export const statuses: { id: ReportStatus; label: string; color: string }[] = [
  { id: "pending", label: "En attente", color: "#D97706" },
  { id: "en_cours", label: "En cours", color: "#2563EB" },
  { id: "retrouve", label: "Retrouvé", color: "#15803D" },
  { id: "clos", label: "Clos", color: "#8B5CF6" },
];

// Le serveur enregistre aussi "investigating" quand un agent prend le dossier
const aliases: Record<string, ReportStatus> = { investigating: "en_cours", resolved: "retrouve", closed: "clos" };

export const getStatus = (status: string) => {
  const id = aliases[status] ?? status;
  return statuses.find((s) => s.id === id) ?? statuses[0];
};

const vehicles: Record<string, { label: string; icon: ComponentType<SVGProps<SVGSVGElement>> }> = {
  motorcycle: { label: "Moto", icon: MotoIcon },
  scooter: { label: "Scooter", icon: MotoIcon },
  bicycle: { label: "Vélo", icon: Bike },
  car: { label: "Voiture", icon: Car },
};

export const getVehicle = (type: string) => vehicles[type] ?? { label: "Autre engin", icon: HelpCircle };

/** Le serveur nomme le modèle "vehicleModel". */
export const getModel = (report: TheftReport) => report.vehicleModel ?? report.model ?? "";

export const getTitle = (report: TheftReport) =>
  [report.brand, getModel(report)].filter(Boolean).join(" ") || getVehicle(report.vehicleType).label;

export const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0].toUpperCase())
    .filter((_, i, letters) => i === 0 || i === letters.length - 1)
    .join("");

export const formatDate = (date: string | Date) =>
  new Date(date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

const statusCode = /"(pending|en_cours|retrouve|clos|investigating|resolved|closed)"/;

/** Statut annoncé par un message, s'il y en a un. */
export const getMessageStatus = (notification: Notification) => {
  const code = notification.message.match(statusCode)?.[1];
  return code ? getStatus(code).id : null;
};

/** Remplace les codes du serveur ("en_cours") par leur libellé dans les messages. */
export const getMessage = (notification: Notification) =>
  notification.message.replace(
    new RegExp(statusCode, "g"),
    (_, status) => `«\u00a0${getStatus(status).label}\u00a0»`
  );

/** Format attendu par la carte. */
export const toSignalement = (report: TheftReport) => {
  const status = getStatus(report.status).id;
  return {
    id: report.reportId,
    vehicleType: getVehicle(report.vehicleType).label,
    brand: report.brand ?? "",
    model: getModel(report),
    color: report.color ?? "",
    licensePlate: report.licensePlate || "Sans plaque",
    description: report.description,
    location: {
      lat: report.location.latitude,
      lng: report.location.longitude,
      address: report.location.address ?? "",
    },
    date: report.createdAt,
    status: status === "pending" ? ("en_cours" as const) : status,
  };
};
