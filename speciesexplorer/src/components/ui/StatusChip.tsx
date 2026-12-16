import { Chip } from "@mui/material";
import { STATUS_COLORS } from "../../theme/AppThemeProvider";

const STATUS_NAME: Record<string, string> = { VU: "Vulnerable", EN: "Endangered", CR: "Critically endangered" };

/** Small coloured chip for an IUCN category code (VU / EN / CR). Unknown codes render neutral. */
export function StatusChip({ code }: { code: string }) {
  const color = STATUS_COLORS[code];
  return (
    <Chip
      size="small"
      label={code}
      title={STATUS_NAME[code]}
      sx={color ? { bgcolor: color, color: "#fff", fontWeight: 700 } : { fontWeight: 700 }}
    />
  );
}
