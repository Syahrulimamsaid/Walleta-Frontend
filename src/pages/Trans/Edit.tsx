import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import { useEffect, useState } from "react";
import Button from "../../components/ui/button/Button";
import { Toast } from "../../components/ui/alert/Toast";
import Label from "../../components/form/Label";
import Input from "../../components/form/input/InputField";
import Select from "../../components/form/Select";
import DatePicker from "../../components/form/date-picker";
import { Transaction } from "../../interface/TransInterface";
import CategoryController from "../../controller/CategoryController";
import Category from "../../interface/CategoryInterface";
import AccountController from "../../controller/AccountController";
import Account from "../../interface/AccountInterface";
import Option from "../../interface/OptionInterface";
import TransController from "../../controller/TransController";
import { useNavigate, useParams } from "react-router";

const EditTrans = () => {
  const { id } = useParams();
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
  const [type, setType] = useState<"INCOME" | "EXPENSE" | "">("");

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

  const getDetail = async () => {
    try {
      const data = await transController.getById(
        localStorage.getItem("token") as string,
        id as string,
      );

      setTrans({
        amount: data.amount,
        description: data.description,
        date: data.date,
        categoryId: data.category?.id as string,
        accountId: data.account?.id as string,
      });

      // set type berdasarkan data
      setType(data.category?.type ?? 'INCOME');
    } catch (err: unknown) {
      if (err instanceof Error) {
        Toast({ message: err.message, variant: "error" });
      }
    }
  };

  const getCategory = async (typeParam: "INCOME" | "EXPENSE" | "") => {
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
      await (transController as unknown as { update?: (token: string, id: string, data: unknown) => Promise<void> }).update?.(
        localStorage.getItem("token") as string,
        id as string,
        {
          ...trans,
          type: type === "INCOME" ? "CREDIT" : "DEBIT",
        },
      );

      Toast({ message: "Update success", variant: "success" });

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
    getAccount();
    if (id) getDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    getCategory(type || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  return (
    <>
      <PageBreadcrumb pageTitle="Edit Transaksi" />

      <div className="mt-5 space-y-6">
        <ComponentCard title="">
          <div className="flex justify-center gap-2 mb-10">
            <Button
              type="button"
              className={`flex-1 ${
                type === "INCOME" ? "bg-blue-600 text-white" : "bg-gray-800"
              }`}
              onClick={() => setType("INCOME")}
            >
              Pendapatan
            </Button>

            <Button
              type="button"
              className={`flex-1 ${
                type === "EXPENSE" ? "bg-red-400 text-white" : "bg-gray-800"
              }`}
              onClick={() => setType("EXPENSE")}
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
                  defaultDate={new Date(trans.date)}
                />
              </div>

              <div>
                <Label>Total</Label>
                <Input
                  name="amount"
                  value={trans.amount}
                  onChange={handleChange}
                  type="number"
                />
              </div>

              <div>
                <Label>Kategori</Label>
                <Select
                  options={category}
                  name="category"
                  defaultValue={trans.accountId}
                  onChange={handleSelect}
                />
              </div>

              <div>
                <Label>Aset</Label>
                <Select
                  options={account}
                  name="account"
                  defaultValue={trans.categoryId}
                  onChange={handleSelect}
                />
              </div>

              <div>
                <Label>Deskripsi</Label>
                <Input
                  name="description"
                  value={trans.description ?? ""}
                  onChange={handleChange}
                  type="text"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button type="submit" className="flex-4">
                Update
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

export default EditTrans;
