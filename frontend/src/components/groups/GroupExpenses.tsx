import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { MemberExpenseBalance } from "@/types/expenses";
import { getPersonalisedGroupExpenses } from "@/utils/api/groups";
import { GroupData } from "@/types/groups";
import { Modal } from "../expenses/Modal";
import AddExpenseForm from "@/components/expenses/AddExpense";
import { Plus, Wallet } from "lucide-react";

export default function GroupExpenses({ group }: { group: GroupData }) {
  const [data, setData] = useState<MemberExpenseBalance | null>(null);
  const groupId = group.id;
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleFormSubmit = () => setIsModalOpen(false);

  useEffect(() => {
    const fetchGroupExpenses = async () => {
      try {
        const response = await getPersonalisedGroupExpenses(groupId);
        setData(response);
      } catch (error) {
        console.error("Error fetching group expenses:", error);
      }
    };
    fetchGroupExpenses();
  }, [groupId]);

  return (
    <Card className="shadow-sm border rounded-lg">
      <CardHeader className="flex justify-between items-center">
        <CardTitle className="flex items-center gap-2 text-lg font-semibold">
          <Wallet className="w-5 h-5 text-primary" />
          Group Expenses
        </CardTitle>
        <Button className="bg-purple-700" size="sm" onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4 mr-1" /> Add Expense
        </Button>

        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Add New Expense"
        >
          <AddExpenseForm
            members={group.members}
            groups={[{ value: group.id, label: group.name }]}
            onSubmitSuccess={handleFormSubmit}
          />
        </Modal>
      </CardHeader>

      <CardContent>
        {data && data.expenses.length > 0 ? (
          <div className="space-y-3">
            {data.expenses.map((exp) => (
              <div
                key={exp.expense_id}
                className="flex justify-between items-center p-3 bg-muted rounded-md hover:shadow-sm transition-shadow"
              >
                <div>
                  <p className="font-medium">{exp.expense_title}</p>
                  <p className="text-xs text-muted-foreground">
                    Paid by {(exp.payers || []).map((p) => `${p.member} (${p.amount})`).join(", ") || "None"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Shared with {(exp.sharers || []).map((s) => `${s.member}: ${s.amount_owed}`).join(", ") || "None"}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    parseFloat(exp.net_balance) >= 0
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {parseFloat(exp.net_balance) >= 0 ? "+" : ""}
                  {exp.net_balance}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-muted-foreground py-8 text-sm">
            No expenses found yet.
          </div>
        )}
      </CardContent>
    </Card>
  );
}