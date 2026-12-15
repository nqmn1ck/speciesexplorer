import { useId } from "react";
import { FormControl, FormHelperText, InputLabel, MenuItem, Select as MuiSelect } from "@mui/material";

export type SelectOption = { value: string; label: string };

type Props = {
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  hint?: string;
};

/** Dropdown for country / state. Empty value shows the placeholder. */
export function Select({ label, value, options, onChange, placeholder = "Select…", disabled, error, hint }: Props) {
  const id = useId();
  return (
    <FormControl margin="dense" disabled={disabled} error={!!error} sx={{ display: "flex" }}>
      <InputLabel id={`${id}-label`} shrink>{label}</InputLabel>
      <MuiSelect
        labelId={`${id}-label`}
        label={label}
        value={value}
        displayEmpty
        notched
        onChange={(e) => onChange(e.target.value)}
        renderValue={(v) => (v ? options.find((o) => o.value === v)?.label ?? v : <span style={{ opacity: 0.6 }}>{placeholder}</span>)}
      >
        <MenuItem value="">{placeholder}</MenuItem>
        {options.map((o) => (
          <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
        ))}
      </MuiSelect>
      {(error || hint) && <FormHelperText>{error ?? hint}</FormHelperText>}
    </FormControl>
  );
}
