const baseUrl = "https://livejs-api.hexschool.io/";
const apiPath = "peggyc";

//前台
const customerApi = `${baseUrl}api/livejs/v1/customer/${apiPath}/`;

//後台
const token = "uT3lEVsTGaSTCTOvglTCxU4hsUy1";
const adminApi = `${baseUrl}api/livejs/v1/admin/${apiPath}/`;
const headers = {
  headers: {
    Authorization: token,
  },
};

// 透過axios套件進行全域或建立實體
const adminInstance = axios.create({ baseURL: adminApi, headers: { authorization: token } });
