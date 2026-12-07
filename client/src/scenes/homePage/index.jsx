import { Box } from "@mui/material";
import { useSelector } from "react-redux";
import Navbar from "scenes/navbar";
import UserWidget from "scenes/widgets/UserWidget";
import PostsWidget from "scenes/widgets/PostsWidget";
import FriendListWidget from "scenes/widgets/FriendListWidget";

export default function HomePage() {
  const user = useSelector((state) => state.user);

  return (
    <>
      <Navbar />
      <Box
        component="main"
        maxWidth={1260}
        mx="auto"
        px={{ xs: 2, sm: 3 }}
        py={3}
        display="grid"
        gridTemplateColumns={{ xs: "minmax(0, 1fr)", md: "minmax(0, 1fr) minmax(0, 2.1fr) minmax(0, 1fr)" }}
        alignItems="start"
        gap={2.5}
      >
        <UserWidget user={user} />
        <PostsWidget userId={user._id} composer={user} />
        <FriendListWidget userId={user._id} />
      </Box>
    </>
  );
}
