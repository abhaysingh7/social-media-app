import { Box, Paper, Typography, useTheme } from "@mui/material";
import Form from "./Form";

export default function LoginPage() {
  const { palette } = useTheme();
  return (
    <Box component="main" px={2} py={{ xs: 3, sm: 6 }}>
      <Paper elevation={0} sx={{ mx: "auto", p: { xs: 2.5, sm: 4 }, maxWidth: 530, borderRadius: 3 }}>
        <Typography component="h1" variant="h2" fontWeight={750} color={palette.neutral.dark}>
          Sociopedia
        </Typography>
        <Typography color={palette.neutral.main} sx={{ mb: 3, mt: 1 }}>
          Share updates and photos with your friends.
        </Typography>
        <Form />
      </Paper>
    </Box>
  );
}
