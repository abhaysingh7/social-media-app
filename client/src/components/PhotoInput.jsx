import { TextField } from "@mui/material";

export default function PhotoInput({ label, onChange }) {
  return (
    <TextField
      type="file"
      label={label}
      fullWidth
      InputLabelProps={{ shrink: true }}
      inputProps={{ accept: "image/jpeg,image/png" }}
      helperText="JPEG or PNG, up to 5 MiB."
      onChange={(event) => onChange(event.target.files[0] || null)}
    />
  );
}
