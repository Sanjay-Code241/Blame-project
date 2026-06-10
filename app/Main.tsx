import React from "react";
import { Home } from "./pages/home";
import LoginForm from "./pages/login";
import cookie from "js-cookie";

export const Main = () => {
  if (cookie.get("auth")) {
    return <Home />;
  }
  return <LoginForm />;
};
