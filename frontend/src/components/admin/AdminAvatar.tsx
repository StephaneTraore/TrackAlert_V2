import { getInitials } from "@/components/citizen/reports";
import { cn } from "@/lib/utils";

/** Photo de l'administrateur, ou ses initiales. Le nom est toujours écrit à côté. */
const AdminAvatar = ({ name, photoURL, className }: { name: string; photoURL?: string; className: string }) =>
  photoURL ? (
    <img src={photoURL} alt="" referrerPolicy="no-referrer" className={cn("rounded-full object-cover", className)} />
  ) : (
    <span aria-hidden="true" className={cn("flex items-center justify-center rounded-full font-semibold", className)}>
      {getInitials(name)}
    </span>
  );

export default AdminAvatar;
