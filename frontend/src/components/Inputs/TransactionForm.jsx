import React, { useState } from "react";
import { LuPlus } from "react-icons/lu";
import Input from "./Input";
import EmojiPickerPopup from "../layouts/EmojiPickerPopup";

const TransactionForm = ({
  primaryFieldKey,
  primaryLabel,
  primaryPlaceholder,
  amountPlaceholder,
  submitLabel,
  onSubmit,
}) => {
  const [formData, setFormData] = useState({
    [primaryFieldKey]: "",
    amount: "",
    date: "",
    icon: "",
  });

  const handleChange = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-1">
      <EmojiPickerPopup
        icon={formData.icon}
        onSelect={(selectedIcon) => handleChange("icon", selectedIcon)}
      />

      <Input
        value={formData[primaryFieldKey]}
        onChange={({ target }) => handleChange(primaryFieldKey, target.value)}
        label={primaryLabel}
        placeholder={primaryPlaceholder}
        type="text"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
        <Input
          value={formData.amount}
          onChange={({ target }) => handleChange("amount", target.value)}
          label="Amount"
          placeholder={amountPlaceholder}
          type="number"
        />
        <Input
          value={formData.date}
          onChange={({ target }) => handleChange("date", target.value)}
          label="Date"
          placeholder=""
          type="date"
        />
      </div>

      <div className="flex justify-end pt-3 border-t border-gray-100 mt-2">
        <button
          type="submit"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-primary hover:bg-violet-600 rounded-xl shadow-sm shadow-purple-500/20 transition-colors cursor-pointer"
        >
          <LuPlus className="text-base" />
          {submitLabel}
        </button>
      </div>
    </form>
  );
};

export default TransactionForm;
