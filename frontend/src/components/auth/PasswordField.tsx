import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { focusRing, inputClass, insideLabelClass } from "./styles";

const labelClasses = {
  hidden: "sr-only",
  above: "mb-1.5 block pl-4 text-sm font-medium",
  inside: insideLabelClass,
};

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: "current-password" | "new-password";
  disabled?: boolean;
  /** hidden : le libellé sert de texte indicatif ; inside : petit libellé dans le champ */
  labelPosition?: keyof typeof labelClasses;
  className?: string;
}

const PasswordField = ({ id, label, value, onChange, autoComplete, disabled, labelPosition = "hidden", className }: PasswordFieldProps) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className={cn(labelPosition === "inside" && "relative")}>
      <label htmlFor={id} className={labelClasses[labelPosition]}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={labelPosition === "hidden" ? label : undefined}
          required
          disabled={disabled}
          className={cn(inputClass, "pr-12", className)}
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          className={`absolute right-0.5 top-1/2 grid -translate-y-1/2 h-11 w-11 place-items-center rounded-xl text-ink/70 hover:text-ink ${focusRing}`}
        >
          {visible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      </div>
    </div>
  );
};

export default PasswordField;
