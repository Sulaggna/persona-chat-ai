import React, { useState, useCallback, useEffect } from 'react';
import { Message as MessageType, PersonaType } from './types';
import { PERSONAS } from './constants';
import { sendMessage } from './services/chatApi';
import Header from './components/Header';
import ChatWindow from './components/ChatWindow';
import ChatInput from './components/ChatInput';
import jsPDF from "jspdf";

const STORAGE_KEY = "personaChats";

// ✅ Voice Output Function (Text → Speech)
const speak = (text: string, persona?: PersonaType) => {
  if (!("speechSynthesis" in window)) return;

  const utterance = new SpeechSynthesisUtterance(text);

  const setVoiceAndSpeak = () => {
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return;

    let selectedVoice = voices[0];

    if (persona === PersonaType.WOMAN) {
      selectedVoice =
        voices.find(v =>
          v.name.toLowerCase().includes("female") ||
          v.name.toLowerCase().includes("woman") ||
          v.lang.toLowerCase().includes("en")
        ) || voices[0];
      utterance.pitch = 1.35;
    } else {
      utterance.pitch = 1;
    }

    utterance.voice = selectedVoice;
    utterance.rate = 1;
    utterance.volume = 1;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  if (window.speechSynthesis.getVoices().length === 0) {
    window.speechSynthesis.onvoiceschanged = setVoiceAndSpeak;
  } else {
    setVoiceAndSpeak();
  }
};

const App: React.FC = () => {
  const [activePersona, setActivePersona] = useState<PersonaType>(PersonaType.RISHI);

  // ✅ Load from localStorage safely
  const [personaMessages, setPersonaMessages] = useState<Record<string, MessageType[]>>(() => {
    try {
      const savedChats = localStorage.getItem(STORAGE_KEY);
      if (savedChats) return JSON.parse(savedChats);
    } catch (e) {
      console.error("Failed to load chats from localStorage:", e);
    }

    return {
      [PersonaType.RISHI]: [],
      [PersonaType.WOMAN]: [],
      [PersonaType.TEACHER]: [],
      [PersonaType.GEN_Z]: [],
    };
  });

  const messages = personaMessages[activePersona] ?? [];
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // ✅ Auto-save to localStorage whenever chats change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(personaMessages));
    } catch (e) {
      console.error("Failed to save chats:", e);
    }
  }, [personaMessages]);

  const handleSendMessage = useCallback(async (text: string) => {
    const userMessage: MessageType = {
      id: `user-${Date.now()}`,
      text,
      sender: 'user',
      timestamp: Date.now(),
    };

    setPersonaMessages(prev => ({
      ...prev,
      [activePersona]: [...(prev[activePersona] ?? []), userMessage],
    }));

    setIsLoading(true);

    const persona = PERSONAS[activePersona];
    const aiMessageId = `ai-${Date.now()}`;

    const aiMessagePlaceholder: MessageType = {
      id: aiMessageId,
      text: '',
      sender: 'ai',
      persona,
      timestamp: Date.now(),
    };

    setPersonaMessages(prev => ({
      ...prev,
      [activePersona]: [...(prev[activePersona] ?? []), aiMessagePlaceholder],
    }));

    try {
      const reply = await sendMessage(text, activePersona);

      setPersonaMessages(prev => ({
        ...prev,
        [activePersona]: (prev[activePersona] ?? []).map(msg =>
          msg.id === aiMessageId ? { ...msg, text: reply } : msg
        ),
      }));

      if (reply?.trim()) speak(reply, activePersona);
    } catch (error) {
      console.error("Error sending message:", error);

      const errorMessage: MessageType = {
        id: `err-${Date.now()}`,
        text: "Backend not reachable. Start the Python server on http://127.0.0.1:8000 and try again.",
        sender: 'ai',
        persona,
        timestamp: Date.now(),
      };

      setPersonaMessages(prev => ({
        ...prev,
        [activePersona]: [
          ...(prev[activePersona] ?? []).filter(msg => msg.id !== aiMessageId),
          errorMessage,
        ],
      }));
    } finally {
      setIsLoading(false);
    }
  }, [activePersona]);

  const clearCurrentChat = () => {
    setPersonaMessages(prev => ({
      ...prev,
      [activePersona]: [],
    }));
  };

  const exportChat = () => {
    const msgs = personaMessages[activePersona];
    if (!msgs || msgs.length === 0) {
      alert("No messages to export");
      return;
    }

    const doc = new jsPDF();
    let y = 15;

    doc.setFontSize(14);
    doc.text(`Persona Chat Export`, 10, y);
    y += 8;

    doc.setFontSize(11);
    doc.text(`Persona: ${activePersona}`, 10, y);
    y += 10;

    msgs.forEach((msg) => {
      const time = new Date(msg.timestamp).toLocaleString();
      const sender = msg.sender === "user" ? "You" : (msg.persona?.name || "AI");
      const content = `[${time}] ${sender}: ${msg.text}`;

      const lines = doc.splitTextToSize(content, 180);
      doc.text(lines, 10, y);
      y += lines.length * 6;

      if (y > 280) {
        doc.addPage();
        y = 15;
      }
    });

    doc.save(`${activePersona}_chat.pdf`);
  };

  return (
    <div
      className="h-screen w-screen flex flex-col bg-gray-900 text-gray-200 font-sans overflow-hidden"
      style={{
        backgroundImage:
          'radial-gradient(circle at top right, rgba(0, 255, 255, 0.1), transparent 40%), radial-gradient(circle at bottom left, rgba(128, 0, 128, 0.1), transparent 40%)'
      }}
    >
      <Header
        activePersona={activePersona}
        setActivePersona={setActivePersona}
        onClearChat={clearCurrentChat}
        onExportChat={exportChat}
      />

      <ChatWindow messages={messages} isLoading={isLoading} />
      <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
    </div>
  );
};

export default App;
