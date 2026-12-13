import { Checkbox, FormControl, FormControlLabel, FormGroup, FormLabel, Tooltip } from "@mui/material";

export type CheckboxOption = { value: string; label: string; description?: string };

type Props = {
  legend: string;
  options: CheckboxOption[];
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
};

/** Multi-select group, e.g. conservation status (VU / EN / CR). */
export function CheckboxGroup({ legend, options, value, onChange, disabled }: Props) {
  const toggle = (v: string) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  return (
    <FormControl component="fieldset" disabled={disabled} margin="dense">
      <FormLabel component="legend" sx={{ fontWeight: 600, fontSize: 14 }}>{legend}</FormLabel>
      <FormGroup row>
        {options.map((o) => (
          <Tooltip key={o.value} title={o.description ?? ""} disableHoverListener={!o.description}>
            <FormControlLabel
              label={o.label}
              control={<Checkbox size="small" checked={value.includes(o.value)} onChange={() => toggle(o.value)} />}
            />
          </Tooltip>
        ))}
      </FormGroup>
    </FormControl>
  );
}
