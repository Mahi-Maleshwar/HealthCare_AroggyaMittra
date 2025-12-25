import React from "react";
import {
  MapPin,
  Phone,
  Mail,
} from "lucide-react";
import { FaInstagram, FaFacebook, FaTwitter } from "react-icons/fa";


const Footer = () => {
  return (
    <footer className="bg-[#1f2f4f] text-gray-200 px-6 pt-16">
      
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10">

        {/* Brand */}
        <div>
          <h2 className="text-2xl font-semibold text-white mb-4">
            Arogya<span className="text-green-400">Mittra</span>
          </h2>
          <p className="text-sm leading-relaxed text-gray-300">
            ArogyaMittra is a simple and affordable healthcare support platform
            designed to help rural communities access medical guidance easily
            and safely.
          </p>
        </div>

        {/* Services */}
        <div>
          <h3 className="text-lg font-medium text-white mb-4">
            Our Services
          </h3>
          <ul className="space-y-2 text-sm text-gray-300">
            <li>› Teleconsultation</li>
            <li>› Symptom Checker</li>
            <li>› Health Records</li>
            <li>› Doctor Connect</li>
          </ul>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-lg font-medium text-white mb-4">
            Quick Links
          </h3>
          <ul className="space-y-2 text-sm text-gray-300">
            <li>› About Us</li>
            <li>› Contact Us</li>
            <li>› Login</li>
            <li>› Register</li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-lg font-medium text-white mb-4">
            Contact Us
          </h3>

          <div className="space-y-3 text-sm text-gray-300">
            <p className="flex gap-2 items-start">
              <MapPin size={16} className="mt-1" />
              Rural Health Center, India
            </p>

            <p className="flex gap-2 items-center">
              <Phone size={16} />
              +91 90000 00000
            </p>

            <p className="flex gap-2 items-center">
              <Mail size={16} />
              support@arogyamittra.in
            </p>
          </div>

          {/* Social */}
          <div className="flex gap-4 mt-6 text-white">
            <FaTwitter className="cursor-pointer hover:text-green-400" />
            <FaFacebook className="cursor-pointer hover:text-green-400" />
            <FaInstagram className="cursor-pointer hover:text-green-400" />
          </div>
        </div>

      </div>

      {/* Bottom Bar */}
      <div className="mt-12 border-t border-white/20 py-4 text-center text-sm text-gray-300">
        © 2025 <span className="text-white font-medium">ArogyaMittra</span>. All Rights Reserved.
      </div>

    </footer>
  );
};

export default Footer;
