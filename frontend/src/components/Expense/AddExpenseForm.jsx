import React from "react";
import TransactionForm from "../Inputs/TransactionForm";

const AddExpenseForm = ({ onAddExpense }) => {
  return (
    <TransactionForm
      primaryFieldKey="category"
      primaryLabel="Expense Category"
      primaryPlaceholder="e.g. Food, Transport"
      amountPlaceholder="e.g. 50"
      submitLabel="Add Expense"
      onSubmit={onAddExpense}
    />
  );
};

export default AddExpenseForm;
