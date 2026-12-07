import { ChatBubbleOutlineOutlined, FavoriteBorderOutlined, FavoriteOutlined } from "@mui/icons-material";
import { Alert, Box, Divider, IconButton, Typography, useTheme } from "@mui/material";
import { useState } from "react";
import { useSelector } from "react-redux";
import Friend from "components/Friend";
import FlexBetween from "components/FlexBetween";
import WidgetWrapper from "components/WidgetWrapper";
import { assetUrl, request } from "api";

export default function PostWidget({ post, onUpdated }) {
  const {
    _id, userId, firstName, lastName, location, userPicturePath,
    description, picturePath, likes = {}, comments = [],
  } = post;
  const { palette } = useTheme();
  const token = useSelector((state) => state.token);
  const viewerId = useSelector((state) => state.user._id);
  const isLiked = Boolean(likes?.[viewerId]);
  const [showComments, setShowComments] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const patchLike = async () => {
    setPending(true);
    setError("");
    try {
      const updated = await request(`/posts/${_id}/like`, {
        method: "PATCH",
        token,
        json: { liked: !isLiked },
      });
      onUpdated(updated);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending(false);
    }
  };

  return (
    <WidgetWrapper component="article">
      <Friend
        friendId={userId}
        name={`${firstName} ${lastName}`}
        subtitle={location}
        userPicturePath={userPicturePath}
      />
      {description && (
        <Typography color={palette.neutral.dark} sx={{ mt: 1.5, overflowWrap: "anywhere", whiteSpace: "pre-wrap" }}>
          {description}
        </Typography>
      )}
      {picturePath && (
        <Box
          component="img"
          alt={`Photo shared by ${firstName} ${lastName}`}
          src={assetUrl(picturePath)}
          sx={{ display: "block", width: "100%", maxHeight: 420, objectFit: "cover", borderRadius: 2, mt: 1.5 }}
        />
      )}
      <Box display="flex" gap={1.5} mt={0.75}>
        <FlexBetween>
          <IconButton onClick={patchLike} disabled={pending} aria-label={isLiked ? "Unlike post" : "Like post"}>
            {isLiked ? <FavoriteOutlined color="primary" /> : <FavoriteBorderOutlined />}
          </IconButton>
          <Typography>{Object.values(likes || {}).filter(Boolean).length}</Typography>
        </FlexBetween>
        {comments.length > 0 && (
          <FlexBetween>
            <IconButton
              onClick={() => setShowComments(!showComments)}
              aria-label={showComments ? "Hide comments" : "Show comments"}
              aria-expanded={showComments}
            >
              <ChatBubbleOutlineOutlined />
            </IconButton>
            <Typography>{comments.length}</Typography>
          </FlexBetween>
        )}
      </Box>
      {error && <Alert severity="error">{error}</Alert>}
      {showComments && comments.map((comment, index) => (
        <Box key={index}>
          <Divider />
          <Typography py={1}>{comment}</Typography>
        </Box>
      ))}
    </WidgetWrapper>
  );
}
