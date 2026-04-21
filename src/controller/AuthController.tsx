import API from "../config/API";
class AuthController {
  async login(email: string, password: string) {
    try {
      const login = await API.post("/auth/login", {
        email: email,
        password: password,
      });

      localStorage.setItem("email", login.data.data.email);
      localStorage.setItem("name", login.data.data.name);
      localStorage.setItem("token", login.data.data.token);
      return login.data;
    } catch (e) {
      console.error(e);
      throw e;
    }
  }

  async logout() {
    try {
      const logout = await API.post(
        "/auth/logout",
        {},
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );

      localStorage.removeItem("username");
      localStorage.removeItem("fullname");
      localStorage.removeItem("role");
      localStorage.removeItem("token");
      return logout.data;
    } catch (e) {
      console.error(e);
      throw e;
    }
  }

  async logked(token: string) {
    try {
      const logked = await API.get("/auth/logked", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return logked.data;
    } catch (e) {
      console.error(e);
      throw e;
    }
  }
}

export default AuthController;
