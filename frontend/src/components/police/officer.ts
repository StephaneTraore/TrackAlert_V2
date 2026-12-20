import { getStatus, getTitle } from "@/components/citizen/reports";
import type { Notification, TheftReport } from "@/types";

export interface Officer {
  _id?: string;
  displayName: string;
  email?: string;
  phone?: string;
  photoURL?: string;
  matricule?: string;
  grade?: string;
  unite?: string;
  commissariat?: string;
}

/** Ce que la connexion a gardé sur l'appareil, en attendant la réponse du serveur. */
export const readOfficer = (): Officer => {
  try {
    const data = JSON.parse(localStorage.getItem("userData") ?? "{}");
    const name = [data.firstName, data.lastName].filter(Boolean).join(" ");
    return { displayName: name || data.displayName || "Agent", email: data.email, grade: data.grade };
  } catch {
    return { displayName: "Agent" };
  }
};

const RECENT = 30 * 24 * 60 * 60 * 1000;

/**
 * Le serveur n'envoie pas de notification à la police : elles sont déduites des signalements.
 * Un dossier en attente est « non lu » tant que l'agent ne l'a pas ouvert.
 */
export const toNotifications = (reports: TheftReport[], readIds: string[]): Notification[] =>
  reports
    .map((report) => ({ report, isPending: getStatus(report.status).id === "pending" }))
    .filter(({ report, isPending }) => isPending || Date.now() - new Date(report.createdAt).getTime() < RECENT)
    .map(({ report, isPending }) => ({
      id: report._id,
      userId: "",
      type: "new_report",
      title: report.priority === "high" ? "Vol signalé, priorité haute" : "Vol signalé",
      message: [getTitle(report), report.licensePlate, report.location.address].filter(Boolean).join(", "),
      read: !isPending || readIds.includes(report._id),
      relatedToId: report._id,
      createdAt: report.createdAt,
    }));

const READ_KEY = "trackalert-police-lus";

export const loadReadIds = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(READ_KEY) ?? "[]");
  } catch {
    return [];
  }
};

export const saveReadIds = (ids: string[]) => localStorage.setItem(READ_KEY, JSON.stringify(ids));
