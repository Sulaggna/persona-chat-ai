import React from 'react';
import { Message as MessageType } from '../types';

interface MessageProps {
  message: MessageType;
}

const Message: React.FC<MessageProps> = ({ message }) => {
  const isUser = message.sender === 'user';

  // ✅ Convert timestamp to readable date & time
  const formattedTime = new Date(message.timestamp).toLocaleString();

  return (
    <div className={`flex items-start gap-3 my-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {!isUser && message.persona && (
        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-2xl flex-shrink-0 bg-gray-800 shadow-md ${message.persona.color}`}>
          {message.persona.avatar}
        </div>
      )}
      <div
        className={`max-w-xs md:max-w-md lg:max-w-2xl px-4 py-3 rounded-2xl shadow-md ${
          isUser
            ? 'bg-purple-600 text-white rounded-br-none'
            : 'bg-gray-700 text-gray-200 rounded-bl-none'
        }`}
      >
        <p className="whitespace-pre-wrap break-words">{message.text}</p>

        {/* ✅ Time & Date */}
        <span className="text-[10px] opacity-60 block mt-1 text-right">
          {formattedTime}
        </span>
      </div>
    </div>
  );
};

export default Message;
