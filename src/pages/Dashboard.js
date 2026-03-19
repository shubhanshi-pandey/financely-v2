import React, { useEffect, useState } from 'react';
import Header from '../components/Header';
import Cards from '../components/Cards';
import { Modal } from 'antd';
import AddExpenseModal from '../components/Modals/addExpense';
import AddIncomeModal from '../components/Modals/addIncome';
import { auth, db } from '../firebase';
import {
  addDoc,
  collection,
  query,
  getDocs
} from 'firebase/firestore';
import { toast } from 'react-toastify';
import { useAuthState } from 'react-firebase-hooks/auth';
import TransactionsTable from '../components/TransactionsTable';
import ChartComponent from '../components/Charts';
import NoTransactions from '../components/NoTransaction';
import MonthlySpendingCard from '../components/MonthlySpendingCard'; // <-- added
import FinanceChatbot from "../components/FinanceChatbot";


function Dashboard() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [user] = useAuthState(auth);

  const [isExpenseModalVisible, setIsExpenseModalVisible] = useState(false);
  const [isIncomeModalVisible, setIsIncomeModalVisible] = useState(false);

  const [income, setIncome] = useState(0);
  const [expense, setExpense] = useState(0);
  const [totalBalance, setTotalBalance] = useState(0);

  // trend objects: { percent: "12.3", up: true/false/neutral }
  const [incomeTrend, setIncomeTrend] = useState({ percent: "0.0", up: "neutral" });
  const [expenseTrend, setExpenseTrend] = useState({ percent: "0.0", up: "neutral" });
  const [balanceTrend, setBalanceTrend] = useState({ percent: "0.0", up: "neutral" });

  // -----------------------------
  // Modals
  // -----------------------------
  const showExpenseModal = () => setIsExpenseModalVisible(true);
  const showIncomeModal = () => setIsIncomeModalVisible(true);
  const handleExpenseCancel = () => setIsExpenseModalVisible(false);
  const handleIncomeCancel = () => setIsIncomeModalVisible(false);

  // -----------------------------
  // Add transaction
  // -----------------------------
  const onFinish = (values, type) => {
    const newTransaction = {
      type,
      date: values.date.format("YYYY-MM-DD"),
      amount: Number(values.amount),
      tag: values.tag,
      name: values.name,
      createdAt: new Date(),
    };

    addTransaction(newTransaction);
  };

  async function addTransaction(transaction, many) {
    try {
      await addDoc(
        collection(db, "users", user.uid, "transactions"),
        transaction
      );

      if (!many) toast.success("Transaction Added!");

      // update local state quickly
      setTransactions((prev) => [...prev, transaction]);
    } catch (e) {
      console.error("Error adding document: ", e);
      if (!many) toast.error("Couldn't add transaction");
    }
  }

  // -----------------------------
  // Fetch transactions
  // -----------------------------
  useEffect(() => {
    fetchTransactions();
  }, [user]);

  const fetchTransactions = async () => {
    if (!user) return;

    setLoading(true);

    try {
      const q = query(collection(db, "users", user.uid, "transactions"));
      const querySnapshot = await getDocs(q);

      const transactionsArray = querySnapshot.docs.map((doc) => ({
        ...doc.data(),
        amount: Number(doc.data().amount) || 0,
      }));

      setTransactions(transactionsArray);
      toast.success("Transactions Fetched!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to load transactions");
    }

    setLoading(false);
  };

  // -----------------------------
  // Calculate totals and trends
  // -----------------------------
  useEffect(() => {
    // totals
    let inc = 0;
    let exp = 0;

    transactions.forEach((t) => {
      if (t.type === "income") inc += Number(t.amount);
      else if (t.type === "expense") exp += Number(t.amount);
    });

    const newBalance = inc - exp;

    setIncome(inc);
    setExpense(exp);
    setTotalBalance(newBalance);

    // trend calculations month-over-month
    if (transactions.length === 0) {
      setIncomeTrend({ percent: "0.0", up: "neutral" });
      setExpenseTrend({ percent: "0.0", up: "neutral" });
      setBalanceTrend({ percent: "0.0", up: "neutral" });
      return;
    }

    const now = new Date();
    const currentMonth = now.getMonth(); // 0-based
    const currentYear = now.getFullYear();

    // last month handling (year boundary)
    const lastMonthDate = new Date(currentYear, currentMonth - 1, 1);
    const lastMonth = lastMonthDate.getMonth();
    const lastMonthYear = lastMonthDate.getFullYear();

    let currInc = 0, lastInc = 0;
    let currExp = 0, lastExp = 0;

    transactions.forEach((t) => {
      // ensure t.date exists and is parseable
      if (!t.date) return;
      const dt = new Date(t.date);
      const m = dt.getMonth();
      const y = dt.getFullYear();
      const amt = Number(t.amount) || 0;

      if (t.type === "income") {
        if (m === currentMonth && y === currentYear) currInc += amt;
        else if (m === lastMonth && y === lastMonthYear) lastInc += amt;
      } else if (t.type === "expense") {
        if (m === currentMonth && y === currentYear) currExp += amt;
        else if (m === lastMonth && y === lastMonthYear) lastExp += amt;
      }
    });

    const calcPercent = (current, last) => {
      if (last === 0 && current === 0) return { percent: "0.0", up: "neutral" };
      if (last === 0 && current > 0) return { percent: (100).toFixed(1), up: "up" };
      const diff = current - last;
      const p = (Math.abs((diff / last) * 100));
      return { percent: p.toFixed(1), up: diff >= 0 ? "up" : "down" };
    };

    const incTrend = calcPercent(currInc, lastInc);
    const expTrend = calcPercent(currExp, lastExp);
    const balTrend = calcPercent(currInc - currExp, lastInc - lastExp);

    setIncomeTrend(incTrend);
    setExpenseTrend(expTrend);
    setBalanceTrend(balTrend);
  }, [transactions]);

  const sortedTransactions = [...transactions].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );

  // -----------------------------
  // JSX
  // -----------------------------
  return (
    <div>
      <Header />

      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          <Cards
            income={income}
            expense={expense}
            totalBalance={totalBalance}
            showExpenseModal={showExpenseModal}
            showIncomeModal={showIncomeModal}
            // pass trend objects
            incomeTrend={incomeTrend}
            expenseTrend={expenseTrend}
            balanceTrend={balanceTrend}
          />

          {/* ▓▓▓▓▓ NEW MONTHLY CARD INSERTED HERE ▓▓▓▓▓ */}
          <MonthlySpendingCard transactions={transactions} />

          {transactions.length !== 0 ? (
            <ChartComponent sortedTransactions={sortedTransactions} />
          ) : (
            <NoTransactions />
          )}

          <AddExpenseModal
            isExpenseModalVisible={isExpenseModalVisible}
            handleExpenseCancel={handleExpenseCancel}
            onFinish={onFinish}
          />

          <AddIncomeModal
            isIncomeModalVisible={isIncomeModalVisible}
            handleIncomeCancel={handleIncomeCancel}
            onFinish={onFinish}
          />

          <TransactionsTable
            transactions={transactions}
            addTransaction={addTransaction}
            fetchTransactions={fetchTransactions}
            userId={user?.uid}
          />
          {/* <FinanceChatbot /> */}

        </>
      )}
    </div>
  );
}

export default Dashboard;
