class Config {
  public static URL = "http://localhost:3333/";
  public static API_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:3333/";
}

export default Config;
