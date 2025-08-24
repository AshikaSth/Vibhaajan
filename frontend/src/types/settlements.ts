export interface Settlement {
  from: {
    id: string;
    username: string;
  };
  to: {
    id: string;
    username: string;
  };
  amount: number;
}
