import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Hero from "../components/Home/Hero";
import FeaturedProducts from "../components/Home/FeaturedProducts";
import Features from "../components/Home/Features";

const Home: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role === "ADMIN" && window.location.pathname !== "/admin") {
      navigate("/admin", { replace: true });
    }
  }, [user, navigate]);


  return (
    <div>
      <Hero />
      <FeaturedProducts />
      <Features />
    </div>
  );
};

export default Home;
