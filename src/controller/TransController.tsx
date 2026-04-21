import API from "../config/API";
import Transaction from "../interface/TransInterface";


class TransController {
  async get(token: string): Promise<Transaction[]> {
    try {
      const data = await API.get<Transaction[]>("/trans", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return data.data;
    } catch (e) {
      console.error(e);
      throw e;
    }
  }
  // async create(token: string, data: Transaction) {
  //   // eslint-disable-next-line no-useless-catch
  //   try {
  //     const barang = await API.post(
  //       "/barangs",
  //       {
  //         nama_barang: data.nama_barang,
  //         kode_satuan: data.kode_satuan,
  //         kode_customer: data.kode_customer,
  //         status: data.status,
  //         content: data.content,
  //       },
  //       {
  //         headers: {
  //           Authorization: `Bearer ${token}`,
  //         },
  //       }
  //     );
  //     return barang.data;
  //   } catch (e) {
  //     throw e;
  //   }
  // }

  // async update(token: string, data: Transaction) {
  //   // eslint-disable-next-line no-useless-catch
  //   try {
  //     const barang = await API.patch(
  //       "/barangs",
  //       {
  //         kode_barang: data.kode_barang,
  //         nama_barang: data.nama_barang,
  //         kode_satuan: data.kode_satuan,
  //         kode_customer: data.kode_customer,
  //         status: data.status,
  //       },
  //       {
  //         headers: {
  //           Authorization: `Bearer ${token}`,
  //         },
  //       }
  //     );
  //     return barang.data;
  //   } catch (e) {
  //     throw e;
  //   }
  // }

  // async delete(token: string, kode_barang: string) {
  //   try {
  //     await API.delete(`/barangs`, {
  //       headers: {
  //         Authorization: `Bearer ${token}`,
  //       },
  //       data: { kode_barang: kode_barang },
  //     });
  //   } catch (e) {
  //     console.error(e);
  //     throw e;
  //   }
  // }

}

export default TransController;
