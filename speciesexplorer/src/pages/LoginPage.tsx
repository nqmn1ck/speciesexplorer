import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Box, Button, Paper, Typography } from "@mui/material";
import { useAuth } from "../auth/AuthContext";
import { TextInput } from "../components/ui/TextInput";


export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: { pathname: string } } | null)?.from?.pathname ?? "/";
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ username?: string; password?: string }>({});

  if (user) return <Navigate to={from} replace />;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!username.trim()) next.username = "Enter a username.";
    if (password.length < 6) next.password = "Password must be at least 6 characters.";
    setErrors(next);
    if (Object.keys(next).length) return;
    login(username.trim());
    navigate(from, { replace: true });
  };

  return (
    <Box sx={{ minHeight: "100dvh", display: "grid", placeItems: "center", p: 2 }}>
      <Paper component="form" onSubmit={submit} noValidate sx={{ p: 4, width: "100%", maxWidth: 380 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }} gutterBottom>Species Explorer</Typography>
        <TextInput label="Username" value={username} onChange={setUsername} error={errors.username} autoComplete="username" />
        <TextInput label="Password" type="password" value={password} onChange={setPassword} error={errors.password} autoComplete="current-password" />
        <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }}>Log in</Button>
      </Paper>
    </Box>
  );
}
