import { isAxiosError } from "axios";

/** Message lisible pour une erreur d'appel au serveur. */
export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (!isAxiosError(error)) return "Une erreur inattendue s'est produite.";
  if (!error.response) return "Impossible de joindre le serveur. Vérifiez votre connexion, puis réessayez.";
  if (error.response.status >= 500) return "Le serveur a rencontré un problème. Réessayez dans quelques minutes.";
  return error.response.data?.message || fallback;
};
