import { useState, useRef, useEffect } from "react";
import { FaPaperPlane } from "react-icons/fa";

const ChatPanel = ({ messages, onSend }) => {
  const [inputText, setInputText] = useState("");
  const bottomRef = useRef(null);

  // Auto-scroll to latest message whenever a new one arrives
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSend(inputText.trim());
    setInputText("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Format the timestamp to a readable time like "3:45 PM"
  const formatTime = (ts) => {
    if (!ts) return "";
    return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Message list */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-slate-500 gap-2">
            <span className="text-3xl">💬</span>
            <p className="text-sm">No messages yet</p>
            <p className="text-xs">Say something to start the chat</p>
          </div>
        ) : (
          messages.map((msg, i) => (
            <div key={i} className={`flex flex-col ${msg.mine ? "items-end" : "items-start"}`}>
              {/* Sender name for received messages */}
              {!msg.mine && (
                <span className="text-xs text-slate-500 mb-1 ml-1">{msg.senderName}</span>
              )}
              <div
                className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                  msg.mine
                    ? "bg-purple-600 text-white rounded-tr-sm"
                    : "bg-slate-700 text-slate-100 rounded-tl-sm"
                }`}
              >
                {msg.text}
              </div>
              <span className="text-xs text-slate-600 mt-1 mx-1">
                {formatTime(msg.timestamp)}
              </span>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div className="p-3 border-t border-slate-700 flex items-center gap-2">
        <input
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          className="flex-1 bg-slate-700 border border-slate-600 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition-colors"
        />
        <button
          onClick={handleSend}
          disabled={!inputText.trim()}
          className="p-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl transition-colors flex-shrink-0"
        >
          <FaPaperPlane className="text-sm text-white" />
        </button>
      </div>
    </div>
  );
};

export default ChatPanel;
