import React from 'react';
import { PersonaType } from '../types';
import { PERSONAS } from '../constants';

interface HeaderProps {
  activePersona: PersonaType;
  setActivePersona: (p: PersonaType) => void;
  onClearChat: () => void; // ✅ clear current persona chat
  onExportChat: () => void;
}

const Header: React.FC<HeaderProps> = ({
  activePersona,
  setActivePersona,
  onClearChat,
  onExportChat,
}) => {
  const personas = Object.values(PERSONAS);

  return (
    <header className="bg-gray-900/50 backdrop-blur-sm p-4 border-b border-cyan-500/20">
      <div className="container mx-auto flex flex-col items-center gap-3">

        {/* ✅ TITLE + CLEAR BUTTON ROW */}
        <div className="w-full flex items-center justify-between">
          <h1 className="text-2xl md:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">
            Persona Chat AI
          </h1>
          {/* ✅ CLEAR CURRENT PERSONA CHAT BUTTON */}
          <div className="flex gap-2">
  <button
    onClick={onExportChat}
    className="bg-white text-black px-3 py-1 rounded text-xs hover:bg-gray-200 transition"
  >
    Export Chat
  </button>

  <button
    onClick={onClearChat}
    className="bg-red-600 text-white px-3 py-1 rounded text-xs hover:bg-red-700 transition"
  >
    Clear Chat
  </button>
</div>

        </div>

        {/* ✅ PERSONA BUTTONS */}
        <div className="flex space-x-2 sm:space-x-4">
          {personas.map((persona) => (
            <div key={persona.name} className="flex flex-col items-center space-y-1">
              <button
                onClick={() => setActivePersona(persona.name)}
                className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center text-3xl transition-all duration-300 transform hover:scale-110
                  ${
                    activePersona === persona.name
                      ? `bg-cyan-900/50 ring-2 ring-cyan-400 shadow-lg ${persona.color}`
                      : 'bg-gray-800'
                  }`}
              >
                {persona.avatar}
              </button>
              <span
                className={`text-xs transition-colors duration-300 ${
                  activePersona === persona.name ? 'text-cyan-400' : 'text-gray-400'
                }`}
              >
                {persona.name}
              </span>
            </div>
          ))}
        </div>

      </div>
    </header>
  );
};

export default Header;
