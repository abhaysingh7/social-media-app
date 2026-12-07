import { Alert, Box, Typography } from "@mui/material";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import Navbar from "scenes/navbar";
import FriendListWidget from "scenes/widgets/FriendListWidget";
import PostsWidget from "scenes/widgets/PostsWidget";
import UserWidget from "scenes/widgets/UserWidget";
import useResource from "useResource";

function ProfileContent({ userId }) {
  const currentUser = useSelector((state) => state.user);
  const token = useSelector((state) => state.token);
  const isOwnProfile = userId === currentUser._id;
  const { data, error, loading } = useResource(
    isOwnProfile ? null : `/users/${userId}`, token, currentUser.friends
  );
  const user = isOwnProfile ? currentUser : data;

  if (error) return <Alert severity="error">{error}</Alert>;
  if (loading) return <Typography role="status">Loading profile…</Typography>;

  return (
    <>
      <Box display="grid" gap={2.5}>
        <UserWidget user={user} />
        <FriendListWidget userId={userId} />
      </Box>
      <PostsWidget userId={userId} isProfile composer={isOwnProfile ? currentUser : undefined} />
    </>
  );
}

export default function ProfilePage() {
  const { userId } = useParams();
  return (
    <>
      <Navbar />
      <Box
        component="main"
        maxWidth={1040}
        mx="auto"
        px={{ xs: 2, sm: 3 }}
        py={3}
        display="grid"
        gridTemplateColumns={{ xs: "minmax(0, 1fr)", md: "minmax(0, 1fr) minmax(0, 2fr)" }}
        alignItems="start"
        gap={2.5}
      >
        <ProfileContent key={userId} userId={userId} />
      </Box>
    </>
  );
}
