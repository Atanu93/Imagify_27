import React, { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";

const ProtectedRoute = ({ children }) => {
    const { token, setShowLogin } = useContext(AppContext);
    const navigate = useNavigate();

    useEffect(() => {
        if (!token) {
            setShowLogin(true);
            navigate("/");
        }
    }, [token, navigate, setShowLogin]);

    if (!token) {
        return null;
    }

    return children;
};

export default ProtectedRoute;