import { DarkMode, LightMode } from "@mui/icons-material";
import { Box, Button, IconButton, Typography, useTheme } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { setMode, setLogout } from "state";

export default function Navbar() {
  const dispatch = useDispatch();
  const id = useSelector((state) => state.user._id);
  const { palette } = useTheme();
  const isDark = palette.mode === "dark";

  return (
    <Box component="nav" aria-label="Main" bgcolor={palette.background.alt}>
      <Box
        maxWidth={1260}
        mx="auto"
        px={{ xs: 2, sm: 3 }}
        py={1.5}
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        gap={1}
      >
        <Typography
          component={Link}
          to="/home"
          color={palette.neutral.dark}
          variant="h3"
          fontWeight={750}
          sx={{ textDecoration: "none" }}
        >
          Sociopedia
        </Typography>
        <Box display="flex" alignItems="center" flexWrap="wrap" gap={{ xs: 0.25, sm: 1 }}>
          <Button component={Link} to="/home" color="inherit">Feed</Button>
          <Button component={Link} to={`/profile/${id}`} color="inherit">My profile</Button>
          <IconButton onClick={() => dispatch(setMode())} aria-label={isDark ? "Use light theme" : "Use dark theme"}>
            {isDark ? <LightMode /> : <DarkMode />}
          </IconButton>
          <Button color="inherit" onClick={() => dispatch(setLogout())}>Log out</Button>
        </Box>
      </Box>
    </Box>
  );
}
