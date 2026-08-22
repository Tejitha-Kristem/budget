// Mock data for the Steady prototype. "Today" is pinned rather than read from
// the system clock so pacing math (spend vs. days elapsed) stays consistent
// no matter when this is opened.
const DATA = {
  TODAY: { day: 19, daysInMonth: 31 },
  MONTH_LABEL: "August 2026",
  LAST_MONTH_LABEL: "July 2026",
  INCOME_THIS_MONTH: 4200,
  SPEND_LAST_MONTH: 783,

  CATEGORIES: [
    { id: "groceries", name: "Groceries", cap: 500 },
    { id: "dining", name: "Dining Out", cap: 200 },
    { id: "transport", name: "Transport", cap: 150 },
    { id: "entertainment", name: "Entertainment", cap: 100 },
    { id: "subscriptions", name: "Subscriptions", cap: 60 },
    { id: "shopping", name: "Shopping", cap: 250 },
  ],

  TRANSACTIONS: [
    { id: "t01", merchant: "Trader Joe's", date: "2026-08-19", amount: 58.40, category: "groceries" },
    { id: "t02", merchant: "Trader Joe's", date: "2026-08-12", amount: 62.15, category: "groceries" },
    { id: "t03", merchant: "Trader Joe's", date: "2026-08-05", amount: 71.20, category: "groceries" },
    { id: "t04", merchant: "Whole Foods", date: "2026-08-15", amount: 49.10, category: "groceries" },
    { id: "t05", merchant: "Whole Foods", date: "2026-08-08", amount: 69.15, category: "groceries" },

    { id: "t06", merchant: "Café Luna", date: "2026-08-18", amount: 34.50, category: "dining" },
    { id: "t07", merchant: "Café Luna", date: "2026-08-14", amount: 28.75, category: "dining" },
    { id: "t08", merchant: "Café Luna", date: "2026-08-09", amount: 31.00, category: "dining" },
    { id: "t09", merchant: "Café Luna", date: "2026-08-03", amount: 22.25, category: "dining" },
    { id: "t10", merchant: "Roll & Bowl", date: "2026-08-17", amount: 19.80, category: "dining" },
    { id: "t11", merchant: "Roll & Bowl", date: "2026-08-11", amount: 26.40, category: "dining" },
    { id: "t12", merchant: "Roll & Bowl", date: "2026-08-06", amount: 33.30, category: "dining" },
    { id: "t13", merchant: "Roll & Bowl", date: "2026-08-02", amount: 42.00, category: "dining" },

    { id: "t14", merchant: "Metro Transit", date: "2026-08-18", amount: 24.00, category: "transport" },
    { id: "t15", merchant: "Metro Transit", date: "2026-08-04", amount: 24.00, category: "transport" },
    { id: "t16", merchant: "Riverside Gas", date: "2026-08-17", amount: 19.50, category: "transport" },
    { id: "t17", merchant: "Riverside Gas", date: "2026-08-07", amount: 28.50, category: "transport" },

    { id: "t18", merchant: "Cinema City", date: "2026-08-10", amount: 15.00, category: "entertainment" },
    { id: "t19", merchant: "Cinema City", date: "2026-08-03", amount: 27.00, category: "entertainment" },

    { id: "t20", merchant: "Streamly", date: "2026-08-01", amount: 15.99, category: "subscriptions" },
    { id: "t21", merchant: "MusicWave", date: "2026-08-01", amount: 9.99, category: "subscriptions" },
    { id: "t22", merchant: "CloudNotes", date: "2026-08-01", amount: 8.00, category: "subscriptions" },
    { id: "t23", merchant: "GymFlex", date: "2026-08-01", amount: 18.02, category: "subscriptions" },

    { id: "t24", merchant: "Everyday Goods", date: "2026-08-13", amount: 45.00, category: "shopping" },
    { id: "t25", merchant: "Everyday Goods", date: "2026-08-06", amount: 32.50, category: "shopping" },
    { id: "t26", merchant: "ShoeBox", date: "2026-08-09", amount: 52.50, category: "shopping" },
  ],
};
