import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface FormMessageProps {
  type: "error" | "success";
  className?: string;
  children: string;
}

const FormMessage = ({ type, className, children }: FormMessageProps) =>
  type === "error" ? (
    <p role="alert" className={cn("mb-4 flex gap-3 rounded-xl bg-red-50 p-4 text-sm leading-relaxed text-red-800", className)}>
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      {children}
    </p>
  ) : (
    <p role="status" className={cn("mb-4 flex gap-3 rounded-xl bg-neutral-100 p-4 text-sm leading-relaxed", className)}>
      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      {children}
    </p>
  );

export default FormMessage;
