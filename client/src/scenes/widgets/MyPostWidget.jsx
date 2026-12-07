import { ImageOutlined } from "@mui/icons-material";
import { Alert, Box, Button, TextField, Typography } from "@mui/material";
import { useState } from "react";
import { useSelector } from "react-redux";
import { request } from "api";
import FlexBetween from "components/FlexBetween";
import PhotoInput from "components/PhotoInput";
import UserImage from "components/UserImage";
import WidgetWrapper from "components/WidgetWrapper";

export default function MyPostWidget({ user, onPosted }) {
  const token = useSelector((state) => state.token);
  const [description, setDescription] = useState("");
  const [showPhoto, setShowPhoto] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const handlePost = async (event) => {
    event.preventDefault();
    if (pending || (!description.trim() && !photo)) return;
    const body = new FormData();
    body.append("description", description.trim());
    if (photo) body.append("picture", photo);
    setError("");
    setPending(true);

    try {
      await request("/posts?response=post", { method: "POST", token, body });
      setDescription("");
      setPhoto(null);
      setShowPhoto(false);
      onPosted();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending(false);
    }
  };

  return (
    <WidgetWrapper>
      <Box component="form" onSubmit={handlePost} display="grid" gap={1.5}>
        <Typography component="h2" variant="h5" fontWeight={650}>Create a post</Typography>
        <FlexBetween gap={1.25}>
          <UserImage image={user.picturePath} name={user.firstName} size="46px" />
          <TextField
            placeholder="Share an update"
            inputProps={{ maxLength: 1000, "aria-label": "Post text" }}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            fullWidth
            multiline
          />
        </FlexBetween>
        {showPhoto && <PhotoInput label="Post photo" onChange={setPhoto} />}
        {error && <Alert severity="error">{error}</Alert>}
        <FlexBetween>
          <Button
            color="inherit"
            startIcon={<ImageOutlined />}
            onClick={() => {
              setShowPhoto(!showPhoto);
              if (showPhoto) setPhoto(null);
            }}
          >
            {showPhoto ? "Remove photo" : "Add photo"}
          </Button>
          <Button
            variant="contained"
            type="submit"
            disabled={pending || (!description.trim() && !photo)}
          >
            {pending ? "Posting…" : "Post"}
          </Button>
        </FlexBetween>
      </Box>
    </WidgetWrapper>
  );
}
