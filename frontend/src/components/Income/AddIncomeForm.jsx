import React from "react";
import TransactionForm from "../Inputs/TransactionForm";

const AddIncomeForm = ({ onAddIncome }) => {
  return (
    <TransactionForm
      primaryFieldKey="source"
      primaryLabel="Income Source"
      primaryPlaceholder="Freelancing, Salary, etc."
      amountPlaceholder="Enter amount"
      submitLabel="Add Income"
      onSubmit={onAddIncome}
    />
  );
};

export default AddIncomeForm;
