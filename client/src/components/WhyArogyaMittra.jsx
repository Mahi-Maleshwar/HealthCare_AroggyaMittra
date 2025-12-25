import React from "react";

const features = [
  {
    icon: "🩺",
    title: "Doctor-Guided Support",
    desc: "Our platform connects you with verified medical professionals for reliable guidance.",
  },
  {
    icon: "🌱",
    title: "Built for Simplicity",
    desc: "Designed especially for rural communities with clear language and easy steps.",
  },
  {
    icon: "🔒",
    title: "Your Data Is Safe",
    desc: "Your health information is protected and never shared without your permission.",
  },
  {
    icon: "⚠️",
    title: "Honest & Transparent",
    desc: "We guide you, but we do not replace doctors or emergency medical services.",
  },
];

const WhyArogyaMittra = () => {
  return (
    <section className="bg-white px-6 py-20">
      <div className="max-w-6xl mx-auto">

        {/* Heading */}
        <div className="text-center mb-14">
          <h2 className="text-2xl font-medium text-gray-800">
            Why ArogyaMittra?
          </h2>
          <p className="mt-4 text-lg text-gray-600">
            Built with care, trust, and responsibility.
          </p>
        </div>

        {/* Trust Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((item) => (
            <div
              key={item.title}
              className="bg-green-50/60 p-6 rounded-xl text-center"
            >
              <div className="text-3xl mb-4">{item.icon}</div>
              <h3 className="text-lg font-medium text-gray-800">
                {item.title}
              </h3>
              <p className="mt-3 text-base text-gray-600 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default WhyArogyaMittra;
