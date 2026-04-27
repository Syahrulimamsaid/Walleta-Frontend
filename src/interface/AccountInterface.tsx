import User from "./UserInterface";
import {Transaction} from "./TransInterface";

interface Account {
  id: string;
  name: string;
  balance: number;
  userId: string;
  createdAt: string;
  user?: User;
  transactions?: Transaction[];
}

export default Account;
