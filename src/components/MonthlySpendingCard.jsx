import React from "react";
import {
  CircularProgressbar,
  buildStyles,
} from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

export default function MonthlySpendingCard({ transactions }) {
  if (!transactions) return null;

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  // Filter transactions of current month
  const currentMonthTx = transactions.filter((t) => {
    if (!t.date) return false;
    const d = new Date(t.date);
    return (
      d.getMonth() + 1 === currentMonth &&
      d.getFullYear() === currentYear
    );
  });

  // Calculate month income, expense
  let monthlyIncome = 0;
  let monthlyExpense = 0;

  currentMonthTx.forEach((t) => {
    if (t.type === "income") monthlyIncome += Number(t.amount);
    else monthlyExpense += Number(t.amount);
  });

  const budget = monthlyIncome; // budget = current month income
  const percent = budget ? Math.min((monthlyExpense / budget) * 100, 100) : 0;

  // Safe spend logic
  const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
  const todayDate = now.getDate();
  const remainingDays = Math.max(daysInMonth - todayDate, 1);

  const remainingBudget = Math.max(budget - monthlyExpense, 0);
  const safeDaily = Math.floor(remainingBudget / remainingDays);

  return (
    <div
      style={{
        width: "350px",
        padding: "20px",
        margin: "0 auto",
        marginTop: "30px",
        background: "white",
        borderRadius: "16px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
      }}
    >
      <h3 style={{ textAlign: "center", marginBottom: "20px", fontSize: "18px" }}>
        Spent in {now.toLocaleString("default", { month: "long" })}
      </h3>

      <div style={{ width: "180px", margin: "0 auto" }}>
        <CircularProgressbar
          value={percent}
          text={`₹${monthlyExpense}`}
          styles={buildStyles({
            pathColor: "#4A7CFD",
            textColor: "#000",
            trailColor: "#E9E9E9",
            textSize: "14px",
          })}
        />
      </div>

      <p style={{ textAlign: "center", marginTop: "10px", color: "green" }}>
        {percent.toFixed(0)}% of your budget
      </p>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: "20px",
          padding: "0 10px",
          fontSize: "14px",
        }}
      >
        <div>
          <strong>Income</strong>
          <p>₹{monthlyIncome}</p>
        </div>

        <div>
          <strong>Budget</strong>
          <p>₹{budget}</p>
        </div>

        <div>
          <strong>Safe to Spend</strong>
          <p>₹{safeDaily}/day</p>
        </div>
      </div>
    </div>
  );
}
