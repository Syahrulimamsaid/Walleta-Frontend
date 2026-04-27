import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import { useEffect, useState } from "react";
import TransController from "../../controller/TransController";
import { IconCirclePlus } from "@tabler/icons-react";
import Button from "../../components/ui/button/Button";
import { Toast } from "../../components/ui/alert/Toast";
import { useNavigate } from "react-router";
import { HeaderTransaction } from "../../interface/TransInterface";
import { formatRupiah } from "../../helpers/formatRupiah";

const IndexTrans = () => {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<HeaderTransaction[]>([]);
  const transController = new TransController();

  useEffect(() => {
    getData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getData = async () => {
    try {
      const data = await transController.get(
        localStorage.getItem("token") as string,
      );
      setTransactions(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        Toast({ message: err.message, variant: "error" });
      }
    }
  };

  const getCategoryIcon = (name?: string) => {
    switch (name) {
      case "Food":
        return "🍜";
      case "Transport":
        return "🚗";
      case "Shopping":
        return "🛍️";
      case "Hiburan":
        return "🎮";
      case "Salary":
        return "💰";
      case "Freelance":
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

          <div className="max-w-full overflow-x-auto">
            {!transactions || transactions.length === 0 ? (
              <span className="h-24 text-center dark:text-white">
                No result found
              </span>
            ) : (
              <>
                {transactions.map((data, key) => (
                  <div
                    className="rounded-xl border  bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 p-4 shadow-sm space-y-4 mb-5 text-xs md:text-sm"
                    key={key}
                  >
                    <div className="flex justify-between items-center bg-blue-100 dark:bg-blue-950 rounded-md p-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm md:text-xl font-bold dark:text-white">
                          {new Date(data.date).getDate()}
                        </span>
                        <span className="text-xs bg-gray-200 dark:bg-blue-500 dark:text-white px-2 py-0.5 rounded">
                          {new Date(data.date).toLocaleDateString("id-ID", {
                            weekday: "short",
                          })}
                        </span>
                        <span className="text-xs text-gray-400">
                          {String(new Date(data.date).getMonth() + 1).padStart(
                            2,
                            "0",
                          )}
                          .{new Date(data.date).getFullYear()}
                        </span>
                      </div>

                      <div className="flex gap-4">
                        <span className="font-semibold text-blue-500">
                          {formatRupiah(data.income)}
                        </span>
                        <span className="font-semibold text-red-500">
                          {formatRupiah(data.expense)}
                        </span>
                      </div>
                    </div>

                    {data.detail.map((detail, key) => (
                      <div
                        className="space-y-3 ps-1 pe-1"
                        key={key}
                        onClick={() => {
                          navigate("/trans/edit/" + detail.id);
                        }}
                      >
                        <div className="grid grid-cols-12 items-center">
                          <div className="col-span-4 md:col-span-2 flex gap-3 items-center">
                            <div className="text-lg">
                              {getCategoryIcon(detail.category?.name)}
                            </div>
                            <div>
                              <p className="font-medium dark:text-gray-300">
                                {detail.category?.name}
                              </p>
                              <p className="text-xs text-gray-400">
                                {detail.category?.type}
                              </p>
                            </div>
                          </div>
                          <div className="col-span-5 md:col-span-6">
                            <p className="font-semibold text-gray-700">
                              {detail.description}
                            </p>
                            <p className="text-gray-500">
                              {detail.account?.name}
                            </p>
                          </div>
                          <div
                            className={`col-span-3 md:col-span-4 text-end ${
                              detail.category?.type === "INCOME"
                                ? "text-blue-500"
                                : "text-red-500"
                            }`}
                          >
                            {formatRupiah(detail.amount)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </>
            )}
          </div>
        </ComponentCard>
      </div>
    </>
  );
};

export default IndexTrans;
