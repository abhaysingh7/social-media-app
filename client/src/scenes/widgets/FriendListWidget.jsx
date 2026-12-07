import { Alert, Box, Typography, useTheme } from "@mui/material";
import { useSelector } from "react-redux";
import Friend from "components/Friend";
import WidgetWrapper from "components/WidgetWrapper";
import useResource from "useResource";

export default function FriendListWidget({ userId }) {
  const { palette } = useTheme();
  const token = useSelector((state) => state.token);
  const currentFriends = useSelector((state) => state.user.friends);
  const { data: friends, error, loading } = useResource(
    `/users/${userId}/friends`, token, currentFriends
  );

  return (
    <WidgetWrapper>
      <Typography component="h2" variant="h5" color={palette.neutral.dark} fontWeight={650} mb={2}>
        Friends
      </Typography>
      {loading && <Typography role="status">Loading friends…</Typography>}
      {error && <Alert severity="error">{error}</Alert>}
      {friends?.length === 0 && <Typography color={palette.neutral.main}>No friends yet.</Typography>}
      <Box display="flex" flexDirection="column" gap={2}>
        {friends?.map((friend) => (
          <Friend
            key={friend._id}
            friendId={friend._id}
            name={`${friend.firstName} ${friend.lastName}`}
            subtitle={friend.occupation}
            userPicturePath={friend.picturePath}
          />
        ))}
      </Box>
    </WidgetWrapper>
  );
}
