import {Transaction} from "./TransInterface";
import User from "./UserInterface";

export type CategoryType = "INCOME" | "EXPENSE";
export default interface Category {
  id: string;
  name: string;
  type: CategoryType;
  userId: string;
  createdAt: string;
  user?: User;
  transactions?: Transaction[];
}
