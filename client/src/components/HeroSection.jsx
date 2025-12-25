import React from "react";
import Illustration from '../assets/instruction.png'

const HeroSection = () => {
  return (
    <section className="bg-green-50/70 px-6 py-20">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        
        {/* Left Content */}
        <div>
          <h1 className="text-3xl sm:text-4xl font-medium text-gray-800 leading-tight">
            Accessible Healthcare <br />
            <span className="text-green-700">For Every Community</span>
          </h1>

          <p className="mt-6 text-lg text-gray-600 leading-relaxed">
            Get simple health guidance, symptom checks, and doctor support —
            designed especially for rural and underserved communities.
          </p>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <button className="bg-green-600 text-white px-6 py-3 rounded-md text-base hover:bg-green-700 transition">
              Check Symptoms
            </button>

            <button className="border border-green-600 text-green-700 px-6 py-3 rounded-md text-base hover:bg-green-100 transition">
              Talk to a Doctor
            </button>
          </div>

          {/* Trust Line */}
          <p className="mt-6 text-sm text-gray-500">
            Trusted. Simple. Secure healthcare support.
          </p>
        </div>

        {/* Right Visual (Placeholder) */}
        <div className="flex justify-center">
          <div className="w-2xl max-w-sm h-80 bg-green-50/70 rounded-lg flex items-center justify-center text-gray-400 text-sm">
            <img src={Illustration} />
          </div>
        </div>

      </div>
    </section>
  );
};

export default HeroSection;
