import { IconButton, InputAdornment, TextField } from "@mui/material";
import ClearIcon from "@mui/icons-material/Clear";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  placeholder?: string;
  type?: string;
  /** Hide the visible label (it still names the input for screen readers). Good for the search box. */
  hideLabel?: boolean;
  clearable?: boolean;
  autoComplete?: string;
};

/** Text field with validation message and optional clear button. Also usable in the login form. */
export function TextInput({ label, value, onChange, error, hint, placeholder, type, hideLabel, clearable, autoComplete }: Props) {
  return (
    <TextField
      label={hideLabel ? undefined : label}
      placeholder={placeholder}
      type={type}
      value={value}
      autoComplete={autoComplete}
      onChange={(e) => onChange(e.target.value)}
      error={!!error}
      helperText={error ?? hint}
      margin="dense"
      slotProps={{
        htmlInput: { "aria-label": label },
        input: {
          endAdornment:
            clearable && value ? (
              <InputAdornment position="end">
                <IconButton size="small" aria-label={`Clear ${label.toLowerCase()}`} onClick={() => onChange("")} edge="end">
                  <ClearIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ) : undefined,
        },
      }}
    />
  );
}
