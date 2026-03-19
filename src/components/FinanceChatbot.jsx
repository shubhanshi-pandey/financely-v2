import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import {
  collection,
  addDoc,
  onSnapshot,
  getDocs,
  query,
  orderBy,
} from "firebase/firestore";
import { useAuthState } from "react-firebase-hooks/auth";

function FinanceChatbot() {
  const [user] = useAuthState(auth);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  // --------------------------
  // Load chat history for user
  // --------------------------
  useEffect(() => {
    if (!user) return;

    const chatRef = collection(db, "users", user.uid, "chatbotMessages");
    const q = query(chatRef, orderBy("createdAt", "asc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map((d) => d.data()));
    });

    return unsubscribe;
  }, [user]);

  // --------------------------
  // Read user's transaction data
  // --------------------------
  const fetchUserTransactions = async () => {
    const transRef = collection(db, "users", user.uid, "transactions");
    const snap = await getDocs(transRef);
    return snap.docs.map((d) => d.data());
  };

  // --------------------------
  // Basic Offline AI — interprets user’s query
  // No API keys required
  // --------------------------
  const answerQuery = async (question, transactions) => {
    const lower = question.toLowerCase();

    const thisMonth = new Date().toISOString().slice(0, 7);

    // Total income this month
    if (lower.includes("income")) {
      let income = 0;
      transactions.forEach((t) => {
        if (t.type === "income" && t.date.startsWith(thisMonth)) {
          income += Number(t.amount);
        }
      });
      return `Your total income this month is ₹${income}.`;
    }

    // Total expense this month
    if (lower.includes("expense")) {
      let exp = 0;
      transactions.forEach((t) => {
        if (t.type === "expense" && t.date.startsWith(thisMonth)) {
          exp += Number(t.amount);
        }
      });
      return `You have spent ₹${exp} this month.`;
    }

    // Balance
    if (lower.includes("balance")) {
      let inc = 0,
        exp = 0;
      transactions.forEach((t) => {
        if (t.type === "income") inc += Number(t.amount);
        else exp += Number(t.amount);
      });
      return `Your current balance is ₹${inc - exp}.`;
    }

    // Today spending
    if (lower.includes("today")) {
      const today = new Date().toISOString().slice(0, 10);
      let total = 0;
      transactions.forEach((t) => {
        if (t.type === "expense" && t.date === today) {
          total += Number(t.amount);
        }
      });
      return `You spent ₹${total} today.`;
    }

    // Tips
    if (lower.includes("save") || lower.includes("tips")) {
      return (
        "Here are money saving tips:\n" +
        "• Track expenses daily\n" +
        "• Create a fixed monthly budget\n" +
        "• Avoid impulse spending\n" +
        "• Save at least 20% of income\n"
      );
    }

    // Generic fallback
    return "I can help you with:\n• Income info\n• Expense info\n• Balance\n• Saving tips\n• Monthly summaries\nAsk me anything!";
  };

  // --------------------------
  // Send message
  // --------------------------
  const sendMessage = async () => {
    if (!input.trim()) return;
    if (!user) return alert("Please login first!");

    const chatRef = collection(db, "users", user.uid, "chatbotMessages");

    const userMessage = {
      sender: "user",
      text: input,
      createdAt: new Date(),
    };

    await addDoc(chatRef, userMessage);

    // Fetch transactions
    const transactions = await fetchUserTransactions();

    // Get AI reply
    const reply = await answerQuery(input, transactions);

    const botMessage = {
      sender: "bot",
      text: reply,
      createdAt: new Date(),
    };

    await addDoc(chatRef, botMessage);

    setInput("");
  };

  return (
    <div
      style={{
        width: "350px",
        height: "450px",
        position: "fixed",
        bottom: "20px",
        right: "20px",
        background: "white",
        borderRadius: "15px",
        padding: "15px",
        boxShadow: "0 4px 10px rgba(0,0,0,0.15)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <h3 style={{ textAlign: "center", marginBottom: "10px" }}>
        Finance Chatbot
      </h3>

      <div
        style={{
          flex: 1,
          overflowY: "scroll",
          border: "1px solid #ccc",
          padding: "10px",
          borderRadius: "8px",
        }}
      >
        {messages.map((msg, idx) => (
          <div
            key={idx}
            style={{
              marginBottom: "10px",
              textAlign: msg.sender === "user" ? "right" : "left",
            }}
          >
            <span
              style={{
                display: "inline-block",
                padding: "8px 12px",
                borderRadius: "10px",
                background: msg.sender === "user" ? "#DCF8C6" : "#EEE",
              }}
            >
              {msg.text}
            </span>
          </div>
        ))}
      </div>

      <div style={{ marginTop: "10px", display: "flex" }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask something..."
          style={{
            flex: 1,
            padding: "8px",
            borderRadius: "8px",
            border: "1px solid #aaa",
          }}
        />
        <button
          onClick={sendMessage}
          style={{
            marginLeft: "10px",
            padding: "8px 12px",
            borderRadius: "8px",
            background: "#4CAF50",
            color: "white",
            border: "none",
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default FinanceChatbot;
