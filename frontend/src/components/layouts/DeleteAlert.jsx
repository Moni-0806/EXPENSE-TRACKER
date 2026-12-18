import React from "react";
import { LuLogOut, LuTrash2 } from "react-icons/lu";

const VARIANT_STYLES = {
  danger: {
    iconWrap: "bg-rose-50 text-rose-600 border border-rose-100",
    confirmBtn:
      "bg-rose-600 hover:bg-rose-700 text-white shadow-sm shadow-rose-500/20",
    Icon: LuTrash2,
  },
  logout: {
    iconWrap: "bg-purple-50 text-primary border border-purple-100",
    confirmBtn:
      "bg-primary hover:bg-violet-600 text-white shadow-sm shadow-purple-500/20",
    Icon: LuLogOut,
  },
};

const DeleteAlert = ({
  content,
  subtext,
  onDelete,
  onCancel,
  confirmText = "Yes, Delete",
  cancelText = "Cancel",
  variant = "danger",
}) => {
  const style = VARIANT_STYLES[variant] || VARIANT_STYLES.danger;
  const Icon = style.Icon;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start gap-4">
        <div
          className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center ${style.iconWrap}`}
        >
          <Icon className="text-xl" />
        </div>
        <div className="pt-0.5">
          <p className="text-sm font-medium text-gray-800 leading-relaxed">
            {content}
          </p>
          {subtext && (
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              {subtext}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2 border-t border-gray-100">
        <button
          type="button"
          className="w-full sm:w-auto px-4 py-2.5 text-sm font-medium text-gray-700 bg-slate-100 rounded-xl hover:bg-slate-200/80 transition-colors cursor-pointer"
          onClick={onCancel}
        >
          {cancelText}
        </button>
        <button
          type="button"
          className={`w-full sm:w-auto px-5 py-2.5 text-sm font-medium rounded-xl transition-colors cursor-pointer ${style.confirmBtn}`}
          onClick={onDelete}
        >
          {confirmText}
        </button>
      </div>
    </div>
  );
};

export default DeleteAlert;
