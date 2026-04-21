import { useState } from "react";
import { EyeCloseIcon, EyeIcon } from "../../icons";
import Label from "./../../components/form/Label";
import Input from "./../../components/form/input/InputField";
import Button from "./../../components/ui/button/Button";
import { Toast } from "../../components/ui/alert/Toast";
import AuthController from "../../controller/AuthController";
import { useNavigate } from "react-router";

interface Auth {
  email: string;
  password: string;
}
export default function SignIn() {
  const authController = new AuthController();
  const [showPassword, setShowPassword] = useState(false);
  const [auth, setAuth] = useState<Auth | null>(null);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    const { name, value } = e.target;
    setAuth({ ...auth!, [name]: value });
  };
  const login = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      await authController.login(auth!.email, auth!.password);
      Toast({ message: "Login Success", variant: "success" });
      navigate("/");
    } catch (err) {
      // if (err instanceof Error) {
      //   console.log('masuk');
        Toast({ message: err.response.data.errors, variant: "error" });
      // } else {
      //   Toast({ message: err.response.data.errors, variant: "error" });
      // }
    }
  };

  return (
    <div className="relative p-6 bg-white z-1 dark:bg-gray-900 sm:p-0">
      <div className="relative flex flex-col justify-center w-full h-screen lg:flex-row dark:bg-gray-900 sm:p-0">
        <div className="flex flex-col flex-1">
          <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
            <div>
              <div className="mb-5 sm:mb-8">
                <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
                  Sign In
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Enter your email and password to sign in!
                </p>
              </div>
              <div>
                <form onSubmit={login}>
                  <div className="space-y-6">
                    <div>
                      <Label>
                        Email <span className="text-error-500">*</span>{" "}
                      </Label>
                      <Input
                        placeholder="Enter your email"
                        id="email"
                        name="email"
                        onChange={handleChange}
                        required={true}
                      />
                    </div>
                    <div>
                      <Label>
                        Password <span className="text-error-500">*</span>{" "}
                      </Label>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          id="password"
                          name="password"
                          required={true}
                          onChange={handleChange}
                          placeholder="Enter your password"
                        />
                        <span
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
                        >
                          {showPassword ? (
                            <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                          ) : (
                            <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-5">
                    <Button className="w-full" size="sm">
                      Sign in
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
