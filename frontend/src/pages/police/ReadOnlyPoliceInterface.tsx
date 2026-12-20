import { useUser } from "@/hooks/useUser";
import PoliceInterface from "./PoliceInterface";

/** Interface police vue par un administrateur : le serveur lui refuse toute modification d'un dossier. */
const ReadOnlyPoliceInterface = () => {
  useUser(); // garde la session de l'administrateur à jour
  return <PoliceInterface readOnly />;
};

export default ReadOnlyPoliceInterface;
