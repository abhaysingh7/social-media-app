import { LocationOnOutlined, WorkOutlineOutlined } from "@mui/icons-material";
import { Box, Divider, Typography, useTheme } from "@mui/material";
import Friend from "components/Friend";
import WidgetWrapper from "components/WidgetWrapper";

export default function UserWidget({ user }) {
  const { palette } = useTheme();
  const { _id, firstName, lastName, location, occupation, friends = [], picturePath } = user;

  return (
    <WidgetWrapper>
      <Typography color={palette.neutral.dark} component="h2" variant="h5" fontWeight={650} mb={2}>
        Profile
      </Typography>
      <Friend friendId={_id} name={`${firstName} ${lastName}`} userPicturePath={picturePath} />
      <Divider sx={{ my: 2 }} />
      <Box display="grid" gap={1} color={palette.neutral.main}>
        {location && (
          <Box display="flex" alignItems="center" gap={1}>
            <LocationOnOutlined fontSize="small" />
            <Typography>{location}</Typography>
          </Box>
        )}
        {occupation && (
          <Box display="flex" alignItems="center" gap={1}>
            <WorkOutlineOutlined fontSize="small" />
            <Typography>{occupation}</Typography>
          </Box>
        )}
        <Typography>{friends.length} {friends.length === 1 ? "friend" : "friends"}</Typography>
      </Box>
    </WidgetWrapper>
  );
}
