import PageBreadcrumb from "../../components/common/PageBreadCrumb.tsx";
import ComponentCard from "../../components/common/ComponentCard.tsx";
import { useEffect, useState } from "react";
import Button from "../../components/ui/button/Button.tsx";
import { Toast } from "../../components/ui/alert/Toast.tsx";
import Label from "../../components/form/Label.tsx";
import Input from "../../components/form/input/InputField.tsx";
import Select from "../../components/form/Select.tsx";
import DatePicker from "../../components/form/date-picker.tsx";
import { Transaction } from "../../interface/TransInterface.tsx";
import CategoryController from "../../controller/CategoryController.tsx";
import Category from "../../interface/CategoryInterface.tsx";
import AccountController from "../../controller/AccountController.tsx";
import Account from "../../interface/AccountInterface.tsx";
import Option from "../../interface/OptionInterface.tsx";
import TransController from "../../controller/TransController.tsx";
import { useNavigate } from "react-router";

const AddTrans = () => {
  const navigate = useNavigate();

  const categoryController = new CategoryController();
  const accountController = new AccountController();
  const transController = new TransController();

  const [trans, setTrans] = useState<Transaction>({
    amount: 0,
    description: "",
    date: new Date().toISOString(),
    categoryId: "",
    accountId: "",
  });

  const [category, setCategory] = useState<Option[]>([]);
  const [account, setAccount] = useState<Option[]>([]);
  const [type, setType] = useState<"income" | "expense">("income");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setTrans((prev) => ({
      ...prev,
      [name]: name === "amount" ? Number(value) : value,
    }));
  };

  const handleSelect = (value: string, name: string) => {
    const keyMap: Record<string, string> = {
      category: "categoryId",
      account: "accountId",
    };

    const key = keyMap[name];
    if (!key) return;

    setTrans((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleDateChange = (dates: Date | Date[]) => {
    const value = Array.isArray(dates) ? dates[0] : dates;

    setTrans((prev) => ({
      ...prev,
      date: value.toISOString(),
    }));
  };

  const getCategory = async (typeParam: "INCOME" | "EXPENSE") => {
    try {
      const data = await categoryController.get(
        localStorage.getItem("token") as string,
        typeParam,
      );

      setCategory(
        data.map((item: Category) => ({
          value: item.id,
          label: item.name,
        })),
      );
    } catch (err: unknown) {
      if (err instanceof Error) {
        Toast({ message: err.message, variant: "error" });
      }
    }
  };

  const getAccount = async () => {
    try {
      const data = await accountController.get(
        localStorage.getItem("token") as string,
      );

      setAccount(
        data.map((item: Account) => ({
          value: item.id,
          label: item.name,
        })),
      );
    } catch (err: unknown) {
      if (err instanceof Error) {
        Toast({ message: err.message, variant: "error" });
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!trans.amount || !trans.categoryId || !trans.accountId) {
      Toast({ message: "Lengkapi semua field", variant: "error" });
      return;
    }

    try {
      await transController.create(localStorage.getItem("token") as string, {
        ...trans,
        type: type === "income" ? "CREDIT" : "DEBIT",
      });

      Toast({ message: "Save data success", variant: "success" });

      setTimeout(() => {
        navigate("/trans");
      }, 500);
    } catch (err: unknown) {
      if (err instanceof Error) {
        Toast({ message: err.message, variant: "error" });
      }
    }
  };

  useEffect(() => {
    getCategory(type === "income" ? "INCOME" : "EXPENSE");
    getAccount();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  return (
    <>
      <PageBreadcrumb pageTitle="Tambah Transaksi" />

      <div className="mt-5 space-y-6">
        <ComponentCard title="">
          <div className="flex justify-center gap-2 mb-10">
            <Button
              type="button"
              variant="filled"
              className={`flex-1 border border-blue-600 text-white ${
                type === "income" ? "bg-blue-600 " : "bg-gray-800"
              }`}
              onClick={() => setType("income")}
            >
              Pendapatan
            </Button>

            <Button
              type="button"
              variant="filled"
              className={`flex-1 border border-red-400 text-white ${
                type === "expense" ? "bg-red-400 " : "bg-gray-800"
              }`}
              onClick={() => setType("expense")}
            >
              Pengeluaran
            </Button>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="space-y-6 mb-15">
              <div>
                <Label>Tanggal</Label>
                <DatePicker
                  id="date"
                  onChange={handleDateChange}
                  Type="date-time"
                  defaultDate={new Date()}
                />
              </div>

              <div>
                <Label>Total</Label>
                <Input
                  id="amount"
                  name="amount"
                  onChange={handleChange}
                  type="number"
                />
              </div>

              <div>
                <Label>Kategori</Label>
                <Select
                  options={category}
                  name="category"
                  placeholder="Pilih kategori"
                  onChange={handleSelect}
                />
              </div>

              <div>
                <Label>Aset</Label>
                <Select
                  options={account}
                  name="account"
                  placeholder="Pilih aset"
                  onChange={handleSelect}
                />
              </div>

              <div>
                <Label>Deskripsi</Label>
                <Input
                  id="description"
                  name="description"
                  onChange={handleChange}
                  type="text"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button type="submit" className="flex-4">
                Save
              </Button>

              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => navigate("/trans")}
              >
                Back
              </Button>
            </div>
          </form>
        </ComponentCard>
      </div>
    </>
  );
};

export default AddTrans;
