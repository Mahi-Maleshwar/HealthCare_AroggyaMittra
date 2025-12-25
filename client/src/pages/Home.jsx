import { useEffect } from "react";
import api from "../api/axios";

import HeroSection from "../components/HeroSection";
import ServicesSection from "../components/ServicesSection";
import HowItWorks from "../components/HowItWorks";
import WhyArogyaMittra from "../components/WhyArogyaMittra";
import CallToAction from "../components/CallToAction";

const Home = () => {

  // 🔹 Backend connectivity test
  useEffect(() => {
    api.get("/test/ping")
      .then(res => console.log("Backend says:", res.data))
      .catch(err => console.error("Backend error:", err));
  }, []);

  return (
    <div>
      <HeroSection />
      <ServicesSection />
      <HowItWorks />
      <WhyArogyaMittra />
      <CallToAction />
    </div>
  );
};

export default Home;
