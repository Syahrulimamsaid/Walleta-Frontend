import API from "../config/API";
import Account from "../interface/AccountInterface";

class AccountController {
  async get(token: string): Promise<Account[]> {
    try {
      const data = await API.get<Account[]>(`/account`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return data.data;
    } catch (e) {
      console.error(e);
      throw e;
    }
  }
}

export default AccountController;
