import { PersonAddOutlined, PersonRemoveOutlined } from "@mui/icons-material";
import { Alert, Box, IconButton, Typography, useTheme } from "@mui/material";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { request } from "api";
import { setFriend } from "state";
import FlexBetween from "./FlexBetween";
import UserImage from "./UserImage";

export default function Friend({ friendId, name, subtitle, userPicturePath }) {
  const dispatch = useDispatch();
  const { _id, friends = [] } = useSelector((state) => state.user);
  const token = useSelector((state) => state.token);
  const { palette } = useTheme();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const isFriend = friends.some((friend) => (friend?._id || friend) === friendId);
  const action = isFriend ? "Remove friend" : "Add friend";

  const patchFriend = async () => {
    setPending(true);
    setError("");
    try {
      const updated = await request(`/users/${_id}/${friendId}`, {
        method: "PATCH",
        token,
        json: { connected: !isFriend },
      });
      dispatch(setFriend({ id: friendId, connected: updated.some((friend) => friend._id === friendId) }));
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending(false);
    }
  };

  return (
    <Box>
      <FlexBetween gap="0.5rem">
        <FlexBetween gap="0.85rem">
          <UserImage image={userPicturePath} name={name} size="48px" />
          <Box>
            <Typography
              component={Link}
              to={`/profile/${friendId}`}
              color={palette.neutral.dark}
              fontWeight={650}
              sx={{ textDecoration: "none", "&:hover": { textDecoration: "underline" } }}
            >
              {name}
            </Typography>
            {subtitle && <Typography color={palette.neutral.main} variant="body2">{subtitle}</Typography>}
          </Box>
        </FlexBetween>
        {friendId !== _id && (
          <IconButton
            onClick={patchFriend}
            disabled={pending}
            aria-label={`${action}: ${name}`}
            sx={{ bgcolor: palette.primary.light, color: palette.primary.dark }}
          >
            {isFriend ? <PersonRemoveOutlined /> : <PersonAddOutlined />}
          </IconButton>
        )}
      </FlexBetween>
      {error && <Alert severity="error" sx={{ mt: 1 }}>{error}</Alert>}
    </Box>
  );
}
