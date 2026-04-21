import PageBreadcrumb from "../../components/common/PageBreadCrumb.tsx";
import ComponentCard from "../../components/common/ComponentCard.tsx";
import Delivery from "../../interface/TransInterface.tsx";
import { useEffect, useState } from "react";
import DeliveryController from "../../controller/DeliveryController.tsx";
import Button from "../../components/ui/button/Button.tsx";
import { Toast } from "../../components/ui/alert/Toast.tsx";
import Label from "../../components/form/Label.tsx";
import Input from "../../components/form/input/InputField.tsx";
import Select from "../../components/form/Select.tsx";
import { useNavigate } from "react-router";
import BarangController from "../../controller/TransController.tsx";
import Option from "../../interface/OptionInterface.tsx";
import DatePicker from "../../components/form/date-picker.tsx";
import Barang from "../../interface/BarangInterface.tsx";

const Add = () => {
  const navigate = useNavigate();
  const deliveryController = new DeliveryController();
  const barangController = new BarangController();
  const [delivery, setDelivery] = useState<Delivery>(null!);
  const [barang, setBarang] = useState<Option[]>([]);
  const [satuan, setSatuan] = useState<Option[]>([]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    const { name, value } = e.target;
    setDelivery({ ...delivery, [name]: value });
  };

  const handleSelectBarang = (value: string) => {
    setDelivery({
      ...delivery,
      kode_barang: value,
      kode_satuan: satuan.find((a) => a.value === value)?.label as string,
    });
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
      await deliveryController.create(
        localStorage.getItem("token") as string,
        delivery,
      );
      Toast({ message: "Save data success", variant: "success" });
      setTimeout(() => {
        navigate("/delivery");
      }, 500);
    } catch (err) {
      Toast({ message: err.response.data.errors, variant: "error" });
    }
  };

  useEffect(() => {
    getBarang();

    setDelivery({
      ...delivery,
      tgl_sp: new Date(),
    });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <PageBreadcrumb pageTitle="Add Delivery" />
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
                />
              </div>{" "}
              <div>
                <Label htmlFor="input">Nomer PO</Label>
                <Input
                  type="text"
                  name="nomer_po"
                  required
                  id="nomer_po"
                  onChange={handleChange}
                  placeholder="Enter Nomer PO"
                />
              </div>{" "}
              <div>
                <Label htmlFor="input">Tanggal</Label>
                <DatePicker
                  id="tgl_sp"
                  onChange={handleChange}
                  defaultDate={new Date()}
                />
              </div>{" "}
              <div>
                <Label>Barang</Label>
                <Select
                  options={barang}
                  required={true}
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
                  required
                  id="qty"
                  onChange={handleChange}
                />
              </div>{" "}
            </div>

            <div className="flex justify-end">
              <Button
                type="button"
                variant="outline"
                className="me-5"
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

export default Add;
