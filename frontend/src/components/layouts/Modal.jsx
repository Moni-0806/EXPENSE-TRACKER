import React from "react";
import { LuX } from "react-icons/lu";

const Modal = ({ children, title, isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto overflow-x-hidden bg-slate-900/40 backdrop-blur-[2px]">
      <div className="relative w-full max-w-lg max-h-[calc(100vh-2rem)] my-auto">
        {/* Modal Content */}
        <div className="relative bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          {/* Modal Header */}
          <div className="flex items-center justify-between px-5 py-4 sm:px-6 border-b border-gray-100">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">
              {title}
            </h3>
            <button
              type="button"
              aria-label="Close modal"
              className="text-gray-400 bg-transparent hover:bg-gray-100 hover:text-gray-700 rounded-lg w-8 h-8 inline-flex items-center justify-center transition-colors cursor-pointer"
              onClick={onClose}
            >
              <LuX className="text-lg" />
            </button>
          </div>
          {/* Modal Body */}
          <div className="p-5 sm:p-6 max-h-[calc(100vh-8rem)] overflow-y-auto">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Modal;
