import { Avatar } from "@mui/material";
import { assetUrl } from "api";

export default function UserImage({ image, name = "", size = "60px" }) {
  return (
    <Avatar alt={name} src={assetUrl(image)} sx={{ width: size, height: size, flexShrink: 0 }}>
      {name ? name[0].toUpperCase() : undefined}
    </Avatar>
  );
}
