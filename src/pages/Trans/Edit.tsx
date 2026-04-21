import PageBreadcrumb from "../../components/common/PageBreadCrumb.tsx";
import ComponentCard from "../../components/common/ComponentCard.tsx";
import { useEffect, useState } from "react";
import Button from "../../components/ui/button/Button.tsx";
import { Toast } from "../../components/ui/alert/Toast.tsx";
import Label from "../../components/form/Label.tsx";
import Input from "../../components/form/input/InputField.tsx";
import Select from "../../components/form/Select.tsx";
import { useNavigate, useParams } from "react-router";
import BarangController from "../../controller/TransController.tsx";
import Barang from "../../interface/BarangInterface.tsx";
import Delivery from "../../interface/TransInterface.tsx";
import DeliveryController from "../../controller/DeliveryController.tsx";
import Option from "../../interface/OptionInterface.tsx";
import DatePicker from "../../components/form/date-picker.tsx";

const Edit = () => {
  const { no_delivery } = useParams<{ no_delivery: string }>();
  const navigate = useNavigate();

  const deliveryController = new DeliveryController();
  const barangController = new BarangController();

  const [delivery, setDelivery] = useState<Delivery>(null!);
  const [barang, setBarang] = useState<Barang | null>(null);
  const [satuan, setSatuan] = useState<Option[]>([]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    const { name, value } = e.target;
    setDelivery((prev) => ({ ...(prev as Delivery), [name]: value }));
  };

  const handleSelectBarang = (value: string) => {
    setDelivery((prev) => ({
      ...(prev as Delivery),
      kode_customer: value,
      kode_satuan: satuan.find((a) => a.value === value)?.label as string,
    }));
  };

  const getData = async () => {
    try {
      const res = await deliveryController.getByDelivery(
        localStorage.getItem("token") as string,
        no_delivery as string,
      );
      setDelivery(res.data);
    } catch (err: any) {
      Toast({
        message: err.response?.data?.errors || "Load failed",
        variant: "error",
      });
    }
  };

  const getBarang = async () => {
    try {
      const data = await barangController.get(
        localStorage.getItem("token") as string,
      );
      setBarang(
        data.data.map((item: Barang) => ({
          value: item.kode_barang,
          label: `${item.nama_barang}  | Satuan : ${item.kode_satuan}`,
        })),
      );
      setSatuan(
        data.data.map((item: Barang) => ({
          value: item.kode_barang,
          label: item.kode_satuan,
        })),
      );
    } catch (err) {
      Toast({ message: err.response.data.errors, variant: "error" });
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      await deliveryController.update(
        localStorage.getItem("token") as string,
        delivery as Delivery,
      );
      Toast({ message: "Update success", variant: "success" });
      navigate("/delivery");
    } catch (err: any) {
      Toast({
        message: err.response?.data?.errors || "Update failed",
        variant: "error",
      });
    }
  };

  useEffect(() => {
    getData();
    getBarang();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!barang) return null;

  return (
    <>
      <PageBreadcrumb pageTitle="Edit Delivery" />
      <div className="mt-5 space-y-6">
        <form onSubmit={handleSubmit}>
          <ComponentCard title="">
            <div className="space-y-6">
              <div>
                <Label htmlFor="input">Nomer SP</Label>
                <Input
                  type="text"
                  name="nomer_sp"
                  required
                  id="nomer_sp"
                  onChange={handleChange}
                  placeholder="Enter Nomer SP"
                  value={delivery?.nomer_sp}
                />
              </div>{" "}
              <div>
                <Label htmlFor="input">Nomer PO</Label>
                <Input
                  type="text"
                  name="nomer_po"
                  required
                  id="nomer_po"
                  value={delivery?.nomer_po}
                  onChange={handleChange}
                  placeholder="Enter Nomer PO"
                />
              </div>{" "}
              <div>
                <Label htmlFor="input">Tanggal</Label>
                <DatePicker
                  id="tgl_sp"
                  onChange={handleChange}
                  defaultDate={delivery?.tgl_sp}
                />
              </div>{" "}
              <div>
                <Label>Barang</Label>
                <Select
                  options={barang}
                  required={true}
                  defaultValue={delivery?.kode_barang}
                  placeholder="Select an barang"
                  onChange={handleSelectBarang}
                  className="dark:bg-dark-900"
                />
              </div>{" "}
              <div>
                <Label htmlFor="input">Satuan</Label>
                <Input
                  type="text"
                  name="kode_satuan"
                  disabled
                  id="kode_satuan"
                  value={delivery?.kode_satuan}
                />
              </div>{" "}
              <div>
                <Label htmlFor="input">Quantity</Label>
                <Input
                  type="number"
                  name="qty"
                  value={delivery?.qty}
                  required
                  id="qty"
                  onChange={handleChange}
                />
              </div>{" "}
            </div>

            <div className="flex justify-end mt-6">
              <Button
                type="button"
                variant="outline"
                className="me-4"
                onClick={() => navigate("/delivery")}
              >
                Back
              </Button>
              <Button type="submit">Save</Button>
            </div>
          </ComponentCard>
        </form>
      </div>
    </>
  );
};

export default Edit;
