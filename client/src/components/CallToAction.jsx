import React from "react";
import { Link } from "react-router-dom";

const CallToAction = () => {
  return (
    <section className="bg-green-50 px-6 py-20">
      <div className="max-w-4xl mx-auto text-center">

        <h2 className="text-2xl font-medium text-gray-800">
          Start Your Health Journey Today
        </h2>

        <p className="mt-5 text-lg text-gray-600 leading-relaxed">
          Get simple guidance, connect with doctors, and take care of your health
          with confidence.
        </p>

        <div className="mt-10 flex justify-center gap-4 flex-wrap">
          <Link
            to="/auth/login"
            className="px-8 py-3 bg-green-600 text-white rounded-lg text-base font-medium hover:bg-green-700 transition"
          >
            Get Started
          </Link>

          <Link
            to="/about"
            className="px-8 py-3 border border-green-600 text-green-700 rounded-lg text-base font-medium hover:bg-green-100 transition"
          >
            Learn More
          </Link>
        </div>

      </div>
    </section>
  );
};

export default CallToAction;
