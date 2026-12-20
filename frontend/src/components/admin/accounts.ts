import type { Notification } from "@/types";

export type AccountStatus = "pending" | "approved" | "rejected";

/** Compte policier tel que le serveur l'envoie. */
export interface PoliceAccount {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  status: AccountStatus;
  createdAt: string;
  matricule?: string;
  phone?: string;
  grade?: string;
  unite?: string;
  commissariat?: string;
  justification?: string;
}

export interface AdminUser {
  displayName: string;
  email: string;
  photoURL?: string;
}

/** Tableau de bord, profil, ou liste des comptes filtrée. */
export type AdminView = "home" | "profile" | "all" | AccountStatus;

export const statusLabels: Record<AccountStatus, string> = {
  pending: "En attente",
  approved: "Approuvé",
  rejected: "Rejeté",
};

export const statusClasses: Record<AccountStatus, string> = {
  pending: "bg-white ring-1 ring-inset ring-neutral-900",
  approved: "bg-neutral-900 text-white",
  rejected: "bg-neutral-200",
};

export const getName = (account: PoliceAccount) => `${account.firstName} ${account.lastName}`;

/** Une demande en attente est « non lue » tant que l'administrateur ne l'a pas ouverte. */
export const toNotifications = (pending: PoliceAccount[], readIds: string[]): Notification[] =>
  pending.map((account) => ({
    id: account._id,
    userId: "",
    type: "message",
    title: "Demande d'accès",
    message: [getName(account), account.grade, account.commissariat].filter(Boolean).join(", "),
    read: readIds.includes(account._id),
    relatedToId: account._id,
    createdAt: account.createdAt,
  }));
