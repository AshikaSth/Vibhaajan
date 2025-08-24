"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingUp, TrendingDown, Wallet } from "lucide-react";
import GroupManager from "@/components/groups/GroupManager";
import RecentActivity from "@/components/dashboard/RecentActivity";
import { getUser } from "@/utils/api/auth";
import { useEffect, useState } from "react";
import { getBalance } from "@/utils/api/groupMember";
import  Link  from "next/link";

const LoadingSpinner = () => (
  <div className="flex justify-center items-center h-64">
    <div className="relative">
      <div className="w-12 h-12 border-4 border-slate-200 border-t-emerald-500 rounded-full animate-spin"></div>
      <div className="absolute inset-0 w-12 h-12 border-4 border-transparent border-r-emerald-300 rounded-full animate-spin animate-reverse"></div>
    </div>
  </div>
);

const defaultBalances = {
  totals: {
    total_amount_owed: 0.0,
    total_amount_paid: 0.0,
    net_balance: 0.0,
  },
};

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [balances, setBalances] = useState(defaultBalances);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);


  useEffect(() => {
    const fetchData = async () => {
      try {
        const userData = await getUser();
        setUser(userData);

        if (userData && userData.id) {
          const balanceData = await getBalance(userData.id);
          setBalances(balanceData);
        }
      } catch (e) {
        console.error("Error fetching dashboard data:", e);
        setError("Failed to load dashboard data. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <LoadingSpinner />
      </div>
    );
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(Number(amount));
  };

  const getBalanceColor = (balance) => {
    if (balance > 0) return "text-emerald-600";
    if (balance < 0) return "text-rose-600";
    return "text-slate-600";
  };

  const getBalanceIcon = (balance) => {
    if (balance > 0) return <TrendingUp className="w-5 h-5 text-emerald-500" />;
    if (balance < 0) return <TrendingDown className="w-5 h-5 text-rose-500" />;
    return <Wallet className="w-5 h-5 text-slate-500" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-12">
        {/* Welcome Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-800 via-blue-800 to-indigo-800 bg-clip-text text-transparent">
            Welcome back, {user?.username ?? "there"}! 👋
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Track your expenses, settle debts, and manage group finances
            effortlessly
          </p>
        </div>

        {/* Financial Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Amount You Owe */}
          <Card className="group relative overflow-hidden bg-white/80 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2">
            <div className="absolute inset-0 bg-gradient-to-br from-rose-500/10 via-pink-500/5 to-transparent"></div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-rose-500/20 to-transparent rounded-full blur-2xl -translate-y-16 translate-x-16"></div>
            <CardHeader className="pb-4 relative z-10">
              <div className="flex items-center justify-between">
                <div className="p-3 bg-rose-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <TrendingUp className="w-6 h-6 text-rose-600" />
                </div>
                <div className="text-right">
                  <CardTitle className="text-sm font-semibold text-slate-600 uppercase tracking-wider">
                    You Owe
                  </CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <p className="text-3xl font-bold text-rose-600 mb-2">
                {formatCurrency(balances.totals.total_amount_paid)}
              </p>
              <p className="text-sm text-slate-500">Outstanding payments</p>
            </CardContent>
          </Card>

          {/* Amount Owed to You */}
          <Card className="group relative overflow-hidden bg-white/80 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-green-500/5 to-transparent"></div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-500/20 to-transparent rounded-full blur-2xl -translate-y-16 translate-x-16"></div>
            <CardHeader className="pb-4 relative z-10">
              <div className="flex items-center justify-between">
                <div className="p-3 bg-emerald-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <TrendingDown className="w-6 h-6 text-emerald-600" />
                </div>
                <div className="text-right">
                  <CardTitle className="text-sm font-semibold text-slate-600 uppercase tracking-wider">
                    Owed to You
                  </CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <p className="text-3xl font-bold text-emerald-600 mb-2">
                {formatCurrency(balances.totals.total_amount_owed)}
              </p>
              <p className="text-sm text-slate-500">Pending receivables</p>
            </CardContent>
          </Card>

          {/* Net Balance */}
          <Card className="group relative overflow-hidden bg-white/80 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-blue-500/5 to-transparent"></div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-500/20 to-transparent rounded-full blur-2xl -translate-y-16 translate-x-16"></div>
            <CardHeader className="pb-4 relative z-10">
              <div className="flex items-center justify-between">
                <div className="p-3 bg-indigo-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  {getBalanceIcon(balances.totals.net_balance)}
                </div>
                <div className="text-right">
                  <CardTitle className="text-sm font-semibold text-slate-600 uppercase tracking-wider">
                    Net Balance
                  </CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <p
                className={`text-3xl font-bold mb-2 ${getBalanceColor(
                  balances.totals.net_balance
                )}`}
              >
                {formatCurrency(balances.totals.net_balance)}
              </p>
              <p className="text-sm text-slate-500">
                Overall financial position
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Sections */}
        <div className="space-y-12">
          {/* Groups Section */}
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl border border-white/20 shadow-xl overflow-hidden">
            <GroupManager viewMode="dashboard" />
          </div>

          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-slate-800 mb-2">
                  Recent Activity
                </h2>
                <p className="text-slate-600">
                  Stay updated with your latest transactions and group
                  activities
                </p>
              </div>
              <Link href="/dashboard/activity-log">
              <Button
                variant="outline"
                size="sm"
                className="border-slate-300 hover:bg-slate-50 rounded-xl"
                
              >
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              </Link>
            </div>
            <RecentActivity />
          </div>
        </div>
      </div>
    </div>
  );
}
