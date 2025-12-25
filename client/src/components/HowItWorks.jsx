import React from "react";

import step1 from '../assets/steps/SymptomAnalyzer.png'
import step2 from '../assets/steps/DoctorCare.png'
import step3 from '../assets/steps/TakeAction.png'

const steps = [
  {
    step: "Step 01",
    title: "Share Your Symptoms",
    description: "Answer a few simple questions about how you are feeling. No medical knowledge is needed.",
    image: step1
  },
  {
    step: "Step 02",
    title: "Recieve Guidance",
    description: "Get basic health guidance or choose to connect with a qualified doctor for further help.",
    image: step2,
  },
  {
    step: "Step 03",
    title: "Take the Next Step",
    description: "Follow the advice, consult a doctor, and safely keep your health information for future use.",
    image: step3,
  },
];

const HowItWorks = () => {
  return (
    <section className="bg-green-50/50 px-6 py-16">
      <div className="max-w-6xl mx-auto">
        
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-2xl font-medium text-gray-800">
            How It Works
          </h2>
          <p className="mt-3 text-gray-600 text-base">
            Getting healthcare support is simple and easy.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((item) => (
            <div
              key={item.step}
              className="bg-white p-6 rounded-lg text-center shadow-sm"
            >
              <img 
              src={item.image}
              alt={item.title}
              className="w-60 h-60 mx-auto mb-6"
              />
              <div className="text-green-600 text-3xl font-light mb-4">
                {item.step}
              </div>

              <h3 className="text-lg font-medium text-gray-800">
                {item.title}
              </h3>

              <p className="mt-3 text-sm text-gray-600 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default HowItWorks;
