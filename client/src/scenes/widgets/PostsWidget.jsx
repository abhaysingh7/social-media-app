import { Alert, Box, Typography } from "@mui/material";
import { useState } from "react";
import { useSelector } from "react-redux";
import WidgetWrapper from "components/WidgetWrapper";
import useResource from "useResource";
import MyPostWidget from "./MyPostWidget";
import PostWidget from "./PostWidget";

export default function PostsWidget({ userId, isProfile = false, composer }) {
  const token = useSelector((state) => state.token);
  const [revision, setRevision] = useState(0);
  const { data: posts, setData, error, loading } = useResource(
    isProfile ? `/posts/${userId}/posts` : "/posts", token, revision
  );

  const updatePost = (post) => {
    setData((list) => list?.map((item) => (item._id === post._id ? post : item)));
  };

  return (
    <Box component="section" aria-label={isProfile ? "Profile posts" : "Feed"} display="grid" gap={2.5}>
      {composer && <MyPostWidget user={composer} onPosted={() => setRevision((value) => value + 1)} />}
      {loading && <WidgetWrapper><Typography role="status">Loading posts…</Typography></WidgetWrapper>}
      {error && <Alert severity="error">{error}</Alert>}
      {posts?.length === 0 && <WidgetWrapper><Typography>No posts yet.</Typography></WidgetWrapper>}
      {posts?.map((post) => <PostWidget key={post._id} post={post} onUpdated={updatePost} />)}
    </Box>
  );
}
