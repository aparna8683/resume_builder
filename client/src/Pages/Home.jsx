import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Banner from "../Components/Home/Banner";
import Hero from "../Components/Home/Hero";
import Features from "../Components/Home/Features";
import Testimonials from "../Components/Home/Testimonials";
import CallToAction from "../Components/Home/CallToAction";
import Footer from "../Components/Home/Footer";

const HOME = () => {
  const { hash } = useLocation();

  useEffect(() => {
    document.title = "Resumify.ai - AI Resume Suite";
  }, []);

  useEffect(() => {
    if (!hash) return;
    const target = document.getElementById(hash.slice(1));
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }, [hash]);

  return (
    <div className="overflow-x-hidden">
      <Banner />
      <Hero />
      <Features />
      <Testimonials />
      <CallToAction />
      <Footer />
    </div>
  );
};

export default HOME;
