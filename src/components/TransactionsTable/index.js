import React, { useState, useEffect } from 'react';
import { Radio, Select, Table } from 'antd';
import searchImg from '../../assets/search.svg';
import Papa from 'papaparse';
import { parse } from 'papaparse';
import { toast } from 'react-toastify';
import AnomalyPopup from '../AnomalyPopup';

function TransactionsTable({ transactions, fetchTransactions, addTransaction }) {
  const { Option } = Select;

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [sortKey, setSortKey] = useState("");

  // Popup state for anomaly alert
  const [popupMessage, setPopupMessage] = useState("");

  const columns = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Amount', dataIndex: 'amount', key: 'amount' },
    { title: 'Tag', dataIndex: 'tag', key: 'tag' },
    { title: 'Date', dataIndex: 'date', key: 'date' },
    { title: 'Type', dataIndex: 'type', key: 'type' },
  ];

  // Filter & sort
  let filteredTransactions = transactions.filter(
    item =>
      (item.name && item.name.toLowerCase().includes(search.toLowerCase())) &&
      (typeFilter === "" || (typeof item.type === "string" && item.type.includes(typeFilter)))
  );

  let sortedTransactions = filteredTransactions.sort((a, b) => {
    if (sortKey === "date") return new Date(a.date) - new Date(b.date);
    if (sortKey === "amount") return a.amount - b.amount;
    return 0;
  });

  // CSV export
  function exportToCsv() {
    const csv = Papa.unparse({
      fields: ["name", "type", "tag", "amount", "date"],
      data: transactions,
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "transactions.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // CSV import
  function importFromCsv(event) {
    event.preventDefault();
    try {
      parse(event.target.files[0], {
        header: true,
        complete: async function(results) {
          for (const transaction of results.data) {
            const newTransaction = {
              ...transaction,
              amount: parseFloat(transaction.amount),
            };
            await addTransaction(newTransaction, true);
          }
        }
      });
      toast.success("All Transactions Added");
      fetchTransactions();
      event.target.files = null;
    } catch (e) {
      toast.error(e.message);
    }
  }

  // ----------------------------
  // Anomaly Detection (current month vs previous months)
  // ----------------------------
  const detectAnomaly = (newTransaction) => {
    if (!newTransaction || !transactions.length) return;

    if (newTransaction.type !== "expense") return; // only check expenses

    const tag = newTransaction.tag;
    const newDate = new Date(newTransaction.date);
    const newMonth = newDate.getMonth();
    const newYear = newDate.getFullYear();

    // Filter past transactions with the same tag before this month
    const pastTransactions = transactions.filter(t => {
      const tDate = new Date(t.date);
      return t.tag === tag &&
        (tDate.getFullYear() < newYear || (tDate.getFullYear() === newYear && tDate.getMonth() < newMonth));
    });

    if (!pastTransactions.length) return;

    // Calculate average monthly spend per tag
    const monthTotals = {};
    pastTransactions.forEach(t => {
      const date = new Date(t.date);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      if (!monthTotals[key]) monthTotals[key] = 0;
      monthTotals[key] += Number(t.amount);
    });

    const monthAverage = Object.values(monthTotals).reduce((a,b)=>a+b,0) / Object.values(monthTotals).length;

    // Compute how many times higher the new expense is
    const times = (newTransaction.amount / monthAverage).toFixed(1);

    const threshold = 2; // only trigger if >=2x
    if (times >= threshold) {
      setPopupMessage(`You spent ${times}x more on ${tag} this month than usual`);
    }
  }

  // ----------------------------
  // Watch for new transaction added
  // ----------------------------
  useEffect(() => {
    if (!transactions.length) return;

    const lastTransaction = transactions[transactions.length - 1];
    detectAnomaly(lastTransaction);
  }, [transactions]);

  // ----------------------------
  // JSX
  // ----------------------------
  return (
    <div style={{ width: "97%", padding: "0rem 2rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", alignItems: "center", marginBottom: "1rem" }}>
        <div className="input-flex">
          <img src={searchImg} width="16" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name"
          />
        </div>

        <Select
          className="select-input"
          onChange={(value) => setTypeFilter(value)}
          value={typeFilter}
          placeholder="Filter"
          allowClear
        >
          <Option value="">All</Option>
          <Option value="income">Income</Option>
          <Option value="expense">Expense</Option>
        </Select>
      </div>

      <div className="my-table">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", marginBottom: "1rem" }}>
          <h2>My Transactions</h2>

          <Radio.Group
            className="input-radio"
            onChange={(e) => setSortKey(e.target.value)}
            value={sortKey}
          >
            <Radio.Button value="">No Sort</Radio.Button>
            <Radio.Button value="date">Sort by Date</Radio.Button>
            <Radio.Button value="amount">Sort by Amount</Radio.Button>
          </Radio.Group>

          <div style={{ display: "flex", justifyContent: "center", gap: "1rem", width: "400px" }}>
            <button className="btn" onClick={exportToCsv}>Export to CSV</button>
            <label htmlFor="file-csv" className="btn btn-blue">Import from CSV</label>
            <input
              onChange={importFromCsv}
              id="file-csv"
              type="file"
              accept=".csv"
              required
              style={{ display: "none" }}
            />
          </div>
        </div>

        <Table dataSource={sortedTransactions} columns={columns} />

      </div>

      {popupMessage && (
        <AnomalyPopup
          message={popupMessage}
          onClose={() => setPopupMessage("")}
        />
      )}
    </div>
  );
}

export default TransactionsTable;
