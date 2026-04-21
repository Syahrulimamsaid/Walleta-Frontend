import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import { useEffect, useState } from "react";
import TransController from "../../controller/TransController";
import { IconCirclePlus } from "@tabler/icons-react";
import Button from "../../components/ui/button/Button";
import { Toast } from "../../components/ui/alert/Toast";
import { useNavigate } from "react-router";
import Transaction from "../../interface/TransInterface";
import { formatRupiah } from "../../helpers/formatRupiah";

const IndexTrans = () => {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const transController = new TransController();

  useEffect(() => {
    getData();
  }, []);

  const getData = async () => {
    try {
      const res = await transController.get(
        localStorage.getItem("token") as string,
      );
      setTransactions(res.data);
    } catch (err: any) {
      Toast({ message: err.response?.data?.errors, variant: "error" });
    }
  };

  const getCategoryIcon = (name?: string) => {
    switch (name) {
      case "Makanan":
        return "🍜";
      case "Transportasi":
        return "🚗";
      case "Belanja":
        return "🛍️";
      case "Hiburan":
        return "🎮";
      case "Gaji":
        return "💰";
      case "Bonus":
        return "🎁";
      default:
        return "📌";
    }
  };

  return (
    <>
      <PageBreadcrumb pageTitle="Transaksi" />

      <div className="mt-5 space-y-6">
        <ComponentCard title="">
          <Button
            size="sm"
            variant="primary"
            startIcon={<IconCirclePlus />}
            onClick={() => navigate("/trans/add")}
          >
            Add New
          </Button>

          <div className="overflow-hidden rounded-xl border dark:border-gray-800">
            <div className="max-w-full overflow-x-auto">
              {!transactions || transactions.length === 0 ? (
                <span className="h-24 text-center dark:text-white">
                  No result found
                </span>
              ) : (
                <>
                  {transactions.map((data, key) => (
                    <div
                      className="rounded-xl border bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 p-4 shadow-sm space-y-4 m-2"
                      key={key}
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <span className="text-xl font-bold dark:text-white">
                            {new Date(data.date).getDate()}
                          </span>
                          <span className="text-xs bg-gray-200 dark:bg-blue-500 dark:text-white px-2 py-0.5 rounded">
                            {new Date(data.date).toLocaleDateString("id-ID", {
                              weekday: "short",
                            })}
                          </span>
                          <span className="text-xs text-gray-400">
                            {String(
                              new Date(data.date).getMonth() + 1,
                            ).padStart(2, "0")}
                            .{new Date(data.date).getFullYear()}
                          </span>
                        </div>

                        <div className="flex gap-4 text-sm">
                          <span className="font-semibold text-blue-500">
                            {formatRupiah(0)}
                          </span>
                          <span className="font-semibold text-red-500">
                            {formatRupiah(data.amount)}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <div className="flex gap-3 items-start">
                            <div className="text-lg">
                              {getCategoryIcon(data.category?.name)}
                            </div>
                            <div>
                              <p className="text-sm font-medium dark:text-gray-300">
                                {data.category?.name}
                              </p>
                              <p className="text-xs text-gray-400">
                                {data.description}
                              </p>
                            </div>
                            <div className="ml-4 text-sm text-gray-600">
                              {data.account?.name}
                            </div>
                          </div>
                          <div className={`text-sm ${data.category?.type == 'INCOME' ? 'text-blue-500':'text-red-500'}`}>
                            {formatRupiah(data.amount)}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        </ComponentCard>
      </div>
    </>
  );
};

export default IndexTrans;
