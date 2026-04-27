import User from "./UserInterface";
import Account from "./AccountInterface";
import Category from "./CategoryInterface";

type TransactionType = "DEBIT" | "CREDIT";
export interface Transaction {
  id?: string;
  amount: number;
  type?: TransactionType;
  description?: string | null;
  date: string;
  userId?: string;
  accountId: string;
  categoryId: string;
  createdAt?: string;

  user?: User;
  account?: Account;
  category?: Category;
}

export interface HeaderTransaction {
  date: string;
  income: number;
  expense: number;

  detail: Transaction[];
}

