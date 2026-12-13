import { useEffect, type ReactNode } from "react";
import { Box, Drawer, IconButton, Paper, Slide, useMediaQuery, useTheme } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

type Props = {
  open: boolean;
  onClose: () => void;
  /** Accessible name, e.g. the species name. */
  title: string;
  children: ReactNode;
};

/**
 * Empty container for detail content. Slides over the right side of the map on desktop,
 * becomes a bottom sheet on mobile. Put it inside the AppShell main area.
 */
export function SidePanel({ open, onClose, title, children }: Props) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  useEffect(() => {
    if (!open || isMobile) return; // Drawer handles Esc itself on mobile
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, isMobile, onClose]);

  const content = (
    <>
      <IconButton aria-label="Close details" onClick={onClose} sx={{ position: "absolute", top: 8, right: 8 }}>
        <CloseIcon />
      </IconButton>
      <Box sx={{ p: 2, pt: 7 }}>{children}</Box>
    </>
  );

  if (isMobile) {
    return (
      <Drawer anchor="bottom" open={open} onClose={onClose}
        sx={{ "& .MuiDrawer-paper": { height: "70%", borderTopLeftRadius: 16, borderTopRightRadius: 16 } }}>
        <Box role="region" aria-label={title} sx={{ position: "relative", overflowY: "auto" }}>{content}</Box>
      </Drawer>
    );
  }

  return (
    <Slide direction="left" in={open} mountOnEnter unmountOnExit>
      <Paper square elevation={4} role="region" aria-label={title}
        sx={{ position: "absolute", top: 0, right: 0, bottom: 0, width: 380, overflowY: "auto", zIndex: 500 }}>
        {content}
      </Paper>
    </Slide>
  );
}
