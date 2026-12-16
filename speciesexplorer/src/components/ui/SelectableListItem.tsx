import type { ReactNode } from "react";
import { Box, List, ListItem, ListItemAvatar, ListItemButton, ListItemText, Skeleton, Typography } from "@mui/material";

type Props = {
  title: string;
  subtitle?: string;
  /** Render subtitle in italics, e.g. a scientific name. */
  subtitleItalic?: boolean;
  /** Usually an <img>; falls back to a grey square. */
  thumbnail?: ReactNode;
  /** e.g. a StatusChip. */
  trailing?: ReactNode;
  selected?: boolean;
  onSelect: () => void;
};

/** Generic clickable row: thumbnail, two lines of text, trailing slot. */
export function SelectableListItem({ title, subtitle, subtitleItalic, thumbnail, trailing, selected, onSelect }: Props) {
  return (
    <ListItem disablePadding>
      <ListItemButton
        selected={selected}
        onClick={onSelect}
        sx={{
          gap: 1.5, border: 1, borderColor: selected ? "primary.main" : "divider",
          borderWidth: selected ? 2 : 1, borderRadius: 1, bgcolor: "background.paper",
        }}
      >
        <ListItemAvatar sx={{ minWidth: 0 }}>
          <Box sx={{ width: 56, height: 56, borderRadius: 0.5, bgcolor: "action.hover", overflow: "hidden", "& img": { width: "100%", height: "100%", objectFit: "cover" } }}>
            {thumbnail}
          </Box>
        </ListItemAvatar>
        <ListItemText
          primary={title}
          secondary={subtitle && <Typography component="span" variant="caption" sx={{ fontStyle: subtitleItalic ? "italic" : "normal" }}>{subtitle}</Typography>}
          slotProps={{
            primary: { noWrap: true, sx: { fontWeight: 700, fontSize: 14 } },
            secondary: { noWrap: true },
          }}
        />
        {trailing}
      </ListItemButton>
    </ListItem>
  );
}

export function SelectableList({ children, label }: { children: ReactNode; label: string }) {
  return <List aria-label={label} disablePadding sx={{ display: "flex", flexDirection: "column", gap: 1 }}>{children}</List>;
}

export function SkeletonRows({ count = 5 }: { count?: number }) {
  return (
    <List disablePadding aria-hidden="true" sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
      {Array.from({ length: count }, (_, i) => (
        <ListItem key={i} sx={{ gap: 1.5, border: 1, borderColor: "divider", borderRadius: 1 }}>
          <Skeleton variant="rounded" width={56} height={56} />
          <Box sx={{ flex: 1 }}>
            <Skeleton width="70%" />
            <Skeleton width="45%" />
          </Box>
        </ListItem>
      ))}
    </List>
  );
}
