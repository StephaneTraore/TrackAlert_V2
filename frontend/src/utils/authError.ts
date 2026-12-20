import type { FirebaseError } from "firebase/app";

/** Message en français pour une erreur de connexion Firebase. */
export const getAuthErrorMessage = (error: FirebaseError): string => {
  const errorCode = error.code;
  switch (errorCode) {
    case 'auth/invalid-email':
      return "L'adresse email n'est pas valide.";
    case 'auth/user-disabled':
      return "Ce compte a été désactivé.";
    case 'auth/user-not-found':
      return "Aucun compte ne correspond à cette adresse email.";
    case 'auth/invalid-credential':
      return "Email ou mot de passe incorrect.";
    case 'auth/wrong-password':
      return "Le mot de passe est incorrect.";
    case 'auth/email-already-in-use':
      return "Cette adresse email est déjà utilisée.";
    case 'auth/operation-not-allowed':
      return "Cette opération n'est pas autorisée.";
    case 'auth/weak-password':
      return "Le mot de passe est trop faible. Il doit contenir au moins 6 caractères.";
    case 'auth/network-request-failed':
      return "Erreur de connexion réseau. Vérifiez votre connexion internet.";
    case 'auth/too-many-requests':
      return "Trop de tentatives de connexion. Veuillez réessayer plus tard.";
    case 'auth/requires-recent-login':
      return "Cette opération nécessite une connexion récente. Veuillez vous reconnecter.";
    default:
      return "Une erreur s'est produite. Veuillez réessayer.";
  }
};
