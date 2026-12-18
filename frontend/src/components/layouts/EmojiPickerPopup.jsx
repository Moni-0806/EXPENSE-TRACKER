import React, { useState } from "react";
import EmojiPicker from "emoji-picker-react";
import { LuImage, LuX } from "react-icons/lu";

const EmojiPickerPopup = ({ icon, onSelect }) => {
  const [isOpen, setIsOpen] = useState(false);

  const isImageUrl = typeof icon === "string" && icon.startsWith("http");

  return (
    <div className="mb-5">
      <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80">
        <button
          type="button"
          className="flex items-center gap-3.5 text-left cursor-pointer group"
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <div className="w-12 h-12 shrink-0 flex items-center justify-center text-2xl bg-purple-50 text-primary border border-purple-100 rounded-xl shadow-xs group-hover:bg-purple-100/70 transition-colors">
            {icon ? (
              isImageUrl ? (
                <img src={icon} alt="Icon" className="w-8 h-8 object-contain" />
              ) : (
                <span>{icon}</span>
              )
            ) : (
              <LuImage className="text-xl" />
            )}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-800 group-hover:text-primary transition-colors">
              {icon ? "Change Icon" : "Pick Icon"}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              Optional emoji to tag this entry
            </p>
          </div>
        </button>
        {icon && (
          <button
            type="button"
            onClick={() => onSelect("")}
            className="text-xs font-medium text-gray-500 hover:text-gray-700 px-2.5 py-1 rounded-lg hover:bg-gray-200/60 transition-colors cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      {isOpen && (
        <div className="relative mt-3 max-w-full overflow-x-auto">
          <button
            type="button"
            aria-label="Close emoji picker"
            className="h-7 w-7 flex items-center justify-center bg-white border border-gray-200 shadow-sm rounded-full absolute top-2 right-2 z-10 text-gray-500 hover:text-gray-800 cursor-pointer"
            onClick={() => setIsOpen(false)}
          >
            <LuX className="text-sm" />
          </button>
          <EmojiPicker
            width="100%"
            height={340}
            onEmojiClick={(emoji) => {
              onSelect(emoji?.emoji || "");
              setIsOpen(false);
            }}
          />
        </div>
      )}
    </div>
  );
};

export default EmojiPickerPopup;
