import React from "react";
import "./styles.css";
import { Card, Row } from "antd";
import Button from "../Button";

/**
 * Trend small component
 * shows arrow, percent and "from last month"
 */
function TrendSmall({ trend }) {
  // trend: { percent: "12.3", up: "up" | "down" | "neutral" }
  const color = trend.up === "up" ? "#16a34a" : trend.up === "down" ? "#ef4444" : "#6b7280";
  const arrow = trend.up === "up" ? "↑" : trend.up === "down" ? "↓" : "";

  return (
    <div style={{ marginTop: 4 }}>
      <span
        style={{
          color,
          fontWeight: 600,
          fontSize: "13px",   // ↓ reduced size
          marginRight: "6px",
        }}
      >
        {arrow} {trend.percent}%
      </span>

      <span
        style={{
          color: "#6b7280",
          fontSize: "11px",   // ↓ slightly smaller helper text
        }}
      >
        from last month
      </span>
    </div>
  );
}


function Cards({
  income,
  expense,
  totalBalance,
  showExpenseModal,
  showIncomeModal,
  resetBalance,
  incomeTrend,
  expenseTrend,
  balanceTrend,
}) {
  return (
    <div>
      <Row className="my-row">

        {/* BALANCE */}
        <Card bordered={true} className="my-card">
          <h2>Current Balance</h2>
          <p style={{ margin: "6px 0", fontSize: 18 }}>₹{totalBalance}</p>
          {/* small trend line with tiny gap */}
          <TrendSmall trend={balanceTrend} />
          <div style={{ marginTop: 18 }}>
            <Button blue={true} text="Reset Balance" onClick={resetBalance} />
          </div>
        </Card>

        {/* INCOME */}
        <Card bordered={true} className="my-card">
          <h2>Total Income</h2>
          <p style={{ margin: "6px 0", fontSize: 18 }}>₹{income}</p>
          <TrendSmall trend={incomeTrend} />
          <div style={{ marginTop: 18 }}>
            <Button blue={true} text="Add Income" onClick={showIncomeModal} />
          </div>
        </Card>

        {/* EXPENSE */}
        <Card bordered={true} className="my-card">
          <h2>Total Expenses</h2>
          <p style={{ margin: "6px 0", fontSize: 18 }}>₹{expense}</p>
          <TrendSmall trend={expenseTrend} />
          <div style={{ marginTop: 18 }}>
            <Button blue={true} text="Add Expense" onClick={showExpenseModal} />
          </div>
        </Card>

      </Row>
    </div>
  );
}

export default Cards;
