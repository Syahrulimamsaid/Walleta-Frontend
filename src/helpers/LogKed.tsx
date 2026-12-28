import AuthController from "../controller/AuthController";

const LogKed = async (): Promise<boolean> => {
  const authController = new AuthController();
  try {
    const res = await authController.logked();
    return Boolean(res);
  } catch {
    return false;
  }
};

export default LogKed;
