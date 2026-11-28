import React, { useState } from 'react';
import { useSiteSettings } from '../../context/SiteSettingsContext';

export const FloatingWhatsApp: React.FC = () => {
  const { settings } = useSiteSettings();
  const [isHovered, setIsHovered] = useState(false);
  const cleanNumber = (settings.whatsappNumber || '+256782844193').replace(/[^0-9]/g, '');
  const whatsappUrl = `https://wa.me/${cleanNumber}`;

  return (
    <aside
      aria-label="Direct WhatsApp contact"
      className="fixed bottom-6 right-6 z-40 flex items-center gap-2 pointer-events-auto"
    >
      {/* Tooltip on hover / desktop */}
      <span
        aria-hidden="true"
        className={`hidden sm:inline-block px-3 py-1.5 bg-[#20221F] text-[#F7F4ED] text-[11px] font-sans font-medium tracking-wider uppercase rounded shadow-lg border border-white/10 transition-all duration-300 pointer-events-none ${
          isHovered ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-2'
        }`}
      >
        Chat on WhatsApp
      </span>

      {/* Floating Action Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        aria-label="Chat with MOS MOS Safaris on WhatsApp (+256 782 844 193)"
        className="w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white flex items-center justify-center shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95 focus:outline-none focus:ring-3 focus:ring-[#25D366]/40 cursor-pointer group"
      >
        {/* Official WhatsApp SVG Vector Icon */}
        <svg
          className="w-7 h-7 fill-current drop-shadow-sm transition-transform duration-300 group-hover:rotate-6"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M17.472 14.382c-.301-.15-1.78-.878-2.056-.978-.276-.1-.477-.15-.678.15s-.778.978-.954 1.179c-.176.2-.351.226-.652.075s-1.27-.468-2.42-1.493c-.894-.798-1.498-1.784-1.674-2.085-.176-.301-.019-.464.132-.614.136-.135.301-.351.452-.527.15-.176.2-.301.301-.502.101-.2.05-.376-.025-.527-.075-.15-.678-1.631-.93-2.235-.244-.588-.493-.508-.678-.518-.176-.008-.376-.01-.577-.01-.2 0-.527.075-.803.376s-1.054 1.029-1.054 2.508 1.079 2.909 1.23 3.109c.15.2 2.124 3.243 5.145 4.549.718.311 1.279.497 1.716.636.722.23 1.378.197 1.898.12.579-.087 1.78-.727 2.031-1.43.251-.703.251-1.305.176-1.43-.076-.126-.277-.201-.578-.352zM12.04 2C6.52 2 2.03 6.49 2.03 12.01c0 1.93.55 3.73 1.51 5.26L2 22l4.89-1.5c1.47.88 3.19 1.39 5.05 1.39 5.52 0 10.01-4.49 10.01-10.01S17.56 2 12.04 2zm0 18.25c-1.61 0-3.1-.47-4.38-1.29l-.31-.2-2.9 1 1-2.83-.2-.33c-.9-1.33-1.42-2.92-1.42-4.59 0-4.55 3.7-8.25 8.25-8.25s8.25 3.7 8.25 8.25-3.7 8.24-8.29 8.24z"/>
        </svg>
      </a>
    </aside>
  );
};
