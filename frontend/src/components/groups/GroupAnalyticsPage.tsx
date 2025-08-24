

"use client";

import React, { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { axiosAuth } from "@/utils/api/axiosAuth";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8B5CF6", "#D946EF"];

interface GroupAnalyticsData {
  expense_by_category: { category: string; amount: number }[];
  member_net_balances: { member: string; balance: number }[];
  member_paid_owed: { member: string; paid: number; owed: number }[];
  expense_timeline: { month: string; amount: number }[];
  payer_contributions: { member: string; amount: number }[];
}

export default function GroupAnalyticsPage({ groupId }: { groupId: string }) {
  const [data, setData] = useState<GroupAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        setLoading(true);
        const res = await axiosAuth.get(`analytics/groups/${groupId}/analytics/`);
        setData({
  ...res.data,
  expense_by_category: res.data.expense_by_category.map((c: any) => ({
    ...c, amount: Number(c.amount)
  })),
  payer_contributions: res.data.payer_contributions.map((p: any) => ({
    ...p, amount: Number(p.amount)
  })),
  member_net_balances: res.data.member_net_balances.map((m: any) => ({
    ...m, balance: Number(m.balance)
  })),
  member_paid_owed: res.data.member_paid_owed.map((m: any) => ({
    ...m, paid: Number(m.paid), owed: Number(m.owed)
  })),
  expense_timeline: res.data.expense_timeline.map((e: any) => ({
    ...e, amount: Number(e.amount)
  })),
});

        setError(null);
      } catch (e) {
        setError("Failed to load analytics data");
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, [groupId]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen text-muted-foreground">
        Loading analytics...
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-red-600 mt-10">
        {error}
      </div>
    );
  }

  if (!data || data.expense_by_category.length === 0) {
    return null;
  }

  return (
    <Card className="shadow-lg max-w-7xl mx-auto p-6">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Group Analytics</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Expense Distribution by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={data.expense_by_category}
                    dataKey="amount"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label
                  >
                    {data.expense_by_category.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Member Net Balances</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.member_net_balances}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="member" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="balance"
                    fill="#82ca9d"
                    label={{ position: "top" }}
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Paid vs Owed per Member</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.member_paid_owed} stackOffset="expand">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="member" />
                  <YAxis tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} />
                  <Tooltip formatter={(value: number) => `$${value}`} />
                  <Legend />
                  <Bar
                    dataKey="paid"
                    stackId="a"
                    fill="#8884d8"
                    name="Paid"
                    radius={[4, 0, 0, 4]}
                  />
                  <Bar
                    dataKey="owed"
                    stackId="a"
                    fill="#82ca9d"
                    name="Owed"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Expense Timeline (Monthly)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={data.expense_timeline}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" />
                  <YAxis />
                  <CartesianGrid strokeDasharray="3 3" />
                  <Tooltip formatter={(value: number) => `$${value}`} />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#8884d8"
                    fillOpacity={1}
                    fill="url(#colorAmount)"
                    name="Amount"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {data.payer_contributions.length > 0 && (
  <Card>
    <CardHeader>
      <CardTitle>Payer Contributions</CardTitle>
    </CardHeader>
    <CardContent>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data.payer_contributions}
            dataKey="amount"
            nameKey="member"
            cx="50%"
            cy="50%"
            outerRadius={100}
            label
          >
            {data.payer_contributions.map((_, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend verticalAlign="bottom" height={36} />
        </PieChart>
      </ResponsiveContainer>
    </CardContent>
  </Card>
)}
        </div>
      </CardContent>
    </Card>
  );
}
