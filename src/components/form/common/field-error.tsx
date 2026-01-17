type FieldErrorProps = {
  field: {
    state: {
      meta: {
        errors: string[];
      };
    };
  };
  size?: "sm" | "xs";
  className?: string;
};

export function FieldError({ field, size = "sm", className }: FieldErrorProps) {
  const errors = field.state.meta.errors;

  if (errors.length === 0) {
    return null;
  }

  const sizeClass = size === "xs" ? "text-xs" : "text-sm";

  return (
    <p className={`${sizeClass} text-destructive ${className || ""}`}>
      {errors[0]}
    </p>
  );
}
