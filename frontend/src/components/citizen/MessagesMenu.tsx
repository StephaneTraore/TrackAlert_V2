import { useState, type ComponentType, type SVGProps } from "react";
import { Archive, Bell, CheckCheck, CheckCircle2, Clock, Search } from "lucide-react";
import { focusRing } from "@/components/auth/styles";
import { cn } from "@/lib/utils";
import useAppStore from "@/store/useAppStore";
import type { Notification } from "@/types";
import Dropdown from "./Dropdown";
import { getMessage, getMessageStatus, type ReportStatus } from "./reports";
import { roundButtonClass } from "./styles";

interface MessagesMenuProps {
  notifications: Notification[];
  onOpen: (notification: Notification) => void;
  /** Par défaut : marque tout comme lu sur le serveur. */
  onReadAll?: () => void;
  triggerClassName?: string;
  className?: string;
}

const tabs: { label: string; empty: string; match: (notification: Notification) => boolean }[] = [
  { label: "Tous", empty: "Aucun message pour le moment.", match: () => true },
  { label: "Non lus", empty: "Vous avez tout lu.", match: (n) => !n.read },
  { label: "Lus", empty: "Aucun message lu.", match: (n) => n.read },
];

const statusIcons: Record<ReportStatus, ComponentType<SVGProps<SVGSVGElement>>> = {
  pending: Clock,
  en_cours: Search,
  retrouve: CheckCircle2,
  clos: Archive,
};

/** L'heure pour aujourd'hui, sinon le jour, avec l'année si elle est passée. */
const formatShortDate = (value: string) => {
  const date = new Date(value);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  }
  return date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
  });
};

const MessagesMenu = ({ notifications, onOpen, onReadAll, triggerClassName, className }: MessagesMenuProps) => {
  const [active, setActive] = useState(0);
  const markAllAsRead = useAppStore((state) => state.markAllAsRead);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const visible = notifications.filter(tabs[active].match);

  return (
    <Dropdown
      label={`Messages, ${unreadCount} non lu${unreadCount > 1 ? "s" : ""}`}
      trigger={
        <>
          <Bell className="h-6 w-6 fill-current" aria-hidden="true" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-xs font-semibold text-white">
              {unreadCount}
            </span>
          )}
        </>
      }
      triggerClassName={cn(roundButtonClass, triggerClassName)}
      className={cn("w-[26rem] max-w-[calc(100vw-2rem)] rounded-3xl bg-neutral-200 p-0 text-neutral-900", className)}
    >
      {/* Changer d'onglet ne doit pas fermer le panneau */}
      <div className="flex h-14 items-stretch pr-2" onClick={(e) => e.stopPropagation()}>
        {tabs.map(({ label }, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={active === i}
            onClick={() => setActive(i)}
            className={cn(
              "relative flex-1 text-sm font-semibold sm:text-base",
              focusRing,
              "rounded-t-3xl focus-visible:-outline-offset-4",
              active === i ? "bg-white" : "text-neutral-600 hover:text-neutral-900"
            )}
          >
            {label}
            {active === i && (
              <>
                <span aria-hidden="true" className="absolute inset-x-[22%] bottom-1.5 h-[3px] rounded-full bg-neutral-900" />
                {/* Raccords arrondis entre l'onglet et la bande grise */}
                {i > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute -left-5 bottom-0 h-5 w-5 bg-[radial-gradient(circle_at_0_0,transparent_19.5px,white_20px)]"
                  />
                )}
                <span
                  aria-hidden="true"
                  className="absolute -right-5 bottom-0 h-5 w-5 bg-[radial-gradient(circle_at_100%_0,transparent_19.5px,white_20px)]"
                />
              </>
            )}
          </button>
        ))}
        <button
          type="button"
          aria-label="Tout marquer comme lu"
          title="Tout marquer comme lu"
          disabled={unreadCount === 0}
          onClick={onReadAll ?? markAllAsRead}
          className={cn("ml-3 flex h-11 w-11 items-center justify-center self-center rounded-full hover:bg-white disabled:opacity-40 disabled:hover:bg-transparent", focusRing)}
        >
          <CheckCheck className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className={cn("max-h-[min(24rem,calc(100vh-11rem))] overflow-y-auto rounded-3xl bg-white px-2 py-2 sm:px-3", active === 0 && "rounded-tl-none")}>
        {visible.length === 0 && <p className="px-3 py-8 text-center text-sm text-neutral-600">{tabs[active].empty}</p>}
        <ul className="divide-y divide-neutral-200">
          {visible.map((notification) => {
            const status = getMessageStatus(notification);
            const Icon = status ? statusIcons[status] : Bell;
            return (
              <li key={notification.id} className="py-1">
                <button
                  type="button"
                  onClick={() => onOpen(notification)}
                  className={cn("flex w-full items-start gap-3 rounded-2xl px-2 py-3 text-left hover:bg-neutral-100", focusRing, "focus-visible:-outline-offset-2")}
                >
                  <span
                    className={cn(
                      "flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
                      notification.read ? "bg-neutral-100" : "bg-neutral-800 text-white"
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className={cn("text-sm sm:text-base", notification.read ? "font-medium" : "font-semibold")}>
                        {notification.title}
                        {!notification.read && <span className="sr-only"> (non lu)</span>}
                      </span>
                      <span className="shrink-0 text-xs text-neutral-600 sm:text-sm">{formatShortDate(notification.createdAt)}</span>
                    </span>
                    <span className="mt-0.5 block break-words text-sm text-neutral-600">{getMessage(notification)}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </Dropdown>
  );
};

export default MessagesMenu;
