import Account from "./AccountInterface";
import { Transaction } from "./TransInterface";
import Category from "./CategoryInterface";

interface User {
  id: string;
  name?: string | null;
  email: string;
  password: string;
  token?: string | null;
  createdAt: string;

  accounts?: Account[];
  categories?: Category[];
  transactions?: Transaction[];
}
export default User;
