import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const PrivateRoute = ({ children }) => {
  const { user } = useContext(AuthContext);

  // if no user, redirect to login
  if (!user) {
    return <Navigate to="/" replace />;
  }

  // otherwise, render the page
  return children;
};

export default PrivateRoute;
