import { useState, type ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { AppBar, Box, Button, IconButton, Menu, MenuItem, Stack, Toolbar, Typography, useMediaQuery, useTheme } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";

type NavItem = { to: string; label: string };

type Props = {
  appName: string;
  navItems: NavItem[];
  userName?: string;
  onLogout: () => void;
  /** Extra content on the right, before the user name. */
  actions?: ReactNode;
};

/** Desktop: name, links, user, Logout. Mobile: name plus a hamburger menu holding links and Logout. */
export function TopBar({ appName, navItems, userName, onLogout, actions }: Props) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);
  const close = () => setAnchor(null);

  return (
    <AppBar position="static" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: "divider" }} component="nav" aria-label="Main">
      <Toolbar sx={{ minHeight: 64, gap: 2 }}>
        <Typography variant="h6" component="span" sx={{ flexShrink: 0, fontWeight: 700 }}>{appName}</Typography>

        {isMobile ? (
          <>
            <Box sx={{ flex: 1 }} />
            <IconButton aria-label="Menu" aria-haspopup="menu" aria-expanded={!!anchor} onClick={(e) => setAnchor(e.currentTarget)}>
              <MenuIcon />
            </IconButton>
            <Menu anchorEl={anchor} open={!!anchor} onClose={close}>
              {navItems.map((n) => (
                <MenuItem key={n.to} component={NavLink} to={n.to} onClick={close}>{n.label}</MenuItem>
              ))}
              <MenuItem onClick={() => { close(); onLogout(); }}>Logout</MenuItem>
            </Menu>
          </>
        ) : (
          <>
            <Stack direction="row" spacing={1} sx={{ flex: 1 }}>
              {navItems.map((n) => (
                <Button key={n.to} component={NavLink} to={n.to} color="inherit"
                  sx={{ "&.active": { borderBottom: 2, borderColor: "primary.main", borderRadius: 0 } }}>
                  {n.label}
                </Button>
              ))}
            </Stack>
            <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
              {actions}
              {userName && <Typography variant="body2">{userName}</Typography>}
              <Button variant="outlined" color="inherit" onClick={onLogout}>Logout</Button>
            </Stack>
          </>
        )}
      </Toolbar>
    </AppBar>
  );
}
