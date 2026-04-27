import API from "../config/API";
import Category from "../interface/CategoryInterface";

class CategoryController {
  async get(token: string, type: string): Promise<Category[]> {
    try {
      const data = await API.get<Category[]>(`/category/${type}`, {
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
}

export default CategoryController;
