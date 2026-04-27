import PageBreadcrumb from "../../components/common/PageBreadCrumb.tsx";
import ComponentCard from "../../components/common/ComponentCard.tsx";
import { useEffect, useState } from "react";
import Button from "../../components/ui/button/Button.tsx";
import { Toast } from "../../components/ui/alert/Toast.tsx";
import Label from "../../components/form/Label.tsx";
import Input from "../../components/form/input/InputField.tsx";
import Select from "../../components/form/Select.tsx";
import { useNavigate } from "react-router";
import DatePicker from "../../components/form/date-picker.tsx";
import { Transaction } from "../../interface/TransInterface.tsx";
import CategoryController from "../../controller/CategoryController.tsx";
import Category from "../../interface/CategoryInterface.tsx";
import AccountController from "../../controller/aCCOUNTController.tsx";
import Account from "../../interface/AccountInterface.tsx";

const AddTrans = () => {
  const navigate = useNavigate();

  const categoryController = new CategoryController();
  const accountController = new AccountController();

  const [trans, setTrans] = useState<Transaction>(null!);
  const [category, setCategory] = useState<[]>(null!);
  const [account, setAccount] = useState<[]>(null!);

  const [type, setType] = useState<"income" | "expense">("income");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    const { name, value } = e.target;
    setTrans({ ...trans, [name]: value });
  };
  const handleSelect = (value: string, name: string) => {
    const keyMap: Record<string, string> = {
      category: "categoryId",
      account: "accountId",
    };

    const key = keyMap[name];

    if (!key) return;

    setTrans((prev: any) => ({
      ...prev,
      [key]: value,
    }));
  };
  const getCategory = async () => {
    try {
      const data = await categoryController.get(
        localStorage.getItem("token") as string,
        "INCOME",
      );
      setCategory(
        data.data.map((item: Category) => ({
          value: item.id,
          label: item.name,
        })),
      );
    } catch (err) {
      Toast({ message: err.response.data.errors, variant: "error" });
    }
  };

  const getAccount = async () => {
    try {
      const data = await accountController.get(
        localStorage.getItem("token") as string,
      );
      setAccount(
        data.data.map((item: Account) => ({
          value: item.id,
          label: item.name,
        })),
      );
    } catch (err) {
      Toast({ message: err.response.data.errors, variant: "error" });
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // try {
    //   await deliveryController.create(
    //     localStorage.getItem("token") as string,
    //     delivery,
    //   );
    //   Toast({ message: "Save data success", variant: "success" });
    //   setTimeout(() => {
    //     navigate("/trans");
    //   }, 500);
    // } catch (err) {
    //   Toast({ message: err.response.data.errors, variant: "error" });
    // }
  };

  useEffect(() => {
    getCategory();
    getAccount();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <PageBreadcrumb pageTitle="Tambah Transaksi" />
      <div className="mt-5 space-y-6">
        <ComponentCard title="">
          <div className="flex justify-center gap-2 mb-10">
            <Button
              type="button"
              variant="outline"
              className={`flex-1 border border-blue-400 text-blue-800 ${type == "income" ? "bg-blue-400" : ""}`}
              onClick={() => {
                setType("income");
              }}
            >
              Pendapatan
            </Button>
            <Button
              type="button"
              variant="outline"
              className={`flex-1 border border-red-400 text-red-800 ${type == "expense" ? "bg-red-400" : ""}`}
              onClick={() => {
                setType("expense");
              }}
            >
              Pengeluaran
            </Button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="space-y-6 mb-15">
              <div>
                <Label htmlFor="input">Tanggal</Label>
                <DatePicker
                  id="date"
                  onChange={handleChange}
                  Type="date-time"
                  defaultDate={new Date()}
                />
              </div>{" "}
              <div>
                <Label htmlFor="input">Total</Label>
                <Input
                  id="amount"
                  name="amount"
                  onChange={handleChange}
                  type="number"
                />
              </div>{" "}
              <div>
                <Label htmlFor="input">Kategori</Label>
                <Select
                  options={category ?? []}
                  required={true}
                  name="category"
                  placeholder="Pilih katergori"
                  onChange={handleSelect}
                  className="dark:bg-dark-900"
                />
              </div>{" "}
              <div>
                <Label htmlFor="input">Aset</Label>
                <Select
                  options={account ?? []}
                  required={true}
                  name="account"
                  placeholder="Pilih aset"
                  onChange={handleSelect}
                  className="dark:bg-dark-900"
                />
              </div>{" "}
              <div>
                <Label htmlFor="input">Deskripsi</Label>
                <Input
                  id="decription"
                  name="decription"
                  onChange={handleChange}
                  type="text"
                />
              </div>{" "}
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
