import { useState } from "react";
import { Alert, Box, Button, TextField } from "@mui/material";
import { Formik } from "formik";
import * as yup from "yup";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { request } from "api";
import PhotoInput from "components/PhotoInput";
import { setLogin } from "state";

const required = "Required";
const loginSchema = yup.object({
  email: yup.string().email("Enter a valid email.").required(required),
  password: yup.string().required(required),
});
const registerSchema = loginSchema.shape({
  firstName: yup.string().trim().min(2).max(50).required(required),
  lastName: yup.string().trim().min(2).max(50).required(required),
  password: yup.string().min(8).required(required),
  location: yup.string().max(100),
  occupation: yup.string().max(100),
});

export default function Form() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const submit = async (values) => {
    setError("");
    setNotice("");
    try {
      if (isRegister) {
        const { photo, ...details } = values;
        const body = new FormData();
        for (const [name, value] of Object.entries(details)) body.append(name, value);
        if (photo) body.append("picture", photo);
        await request("/auth/register", { method: "POST", body });
        setEmail(values.email);
        setIsRegister(false);
        setNotice("Account created. Sign in to continue.");
      } else {
        const session = await request("/auth/login", { method: "POST", json: values });
        dispatch(setLogin(session));
        navigate("/home", { replace: true });
      }
    } catch (failure) {
      setError(failure.message);
    }
  };

  return (
    <Formik
      key={isRegister ? "register" : "login"}
      onSubmit={submit}
      initialValues={isRegister
        ? { firstName: "", lastName: "", location: "", occupation: "", email, password: "", photo: null }
        : { email, password: "" }}
      validationSchema={isRegister ? registerSchema : loginSchema}
    >
      {({ getFieldProps, errors, touched, handleSubmit, setFieldValue, isSubmitting }) => {
        const field = (name, label, input = {}) => (
          <TextField
            {...getFieldProps(name)}
            label={label}
            error={Boolean(touched[name] && errors[name])}
            helperText={touched[name] && errors[name]}
            fullWidth
            {...input}
          />
        );
        return (
          <Box component="form" onSubmit={handleSubmit} display="grid" gap={2} noValidate>
            {notice && <Alert severity="success">{notice}</Alert>}
            {error && <Alert severity="error">{error}</Alert>}
            {isRegister && (
              <>
                <Box display="grid" gridTemplateColumns={{ xs: "1fr", sm: "1fr 1fr" }} gap={2}>
                  {field("firstName", "First name", { autoComplete: "given-name" })}
                  {field("lastName", "Last name", { autoComplete: "family-name" })}
                </Box>
                {field("location", "Location", { autoComplete: "address-level2" })}
                {field("occupation", "Occupation", { autoComplete: "organization-title" })}
                <PhotoInput label="Profile photo (optional)" onChange={(photo) => setFieldValue("photo", photo)} />
              </>
            )}
            {field("email", "Email", { type: "email", autoComplete: "email" })}
            {field("password", "Password", {
              type: "password",
              autoComplete: isRegister ? "new-password" : "current-password",
            })}
            <Button type="submit" variant="contained" fullWidth disabled={isSubmitting}>
              {isRegister ? "Create account" : "Sign in"}
            </Button>
            <Button
              color="inherit"
              disabled={isSubmitting}
              onClick={() => {
                setIsRegister(!isRegister);
                setError("");
                setNotice("");
              }}
            >
              {isRegister ? "Back to sign in" : "New to Sociopedia? Create an account"}
            </Button>
          </Box>
        );
      }}
    </Formik>
  );
}
