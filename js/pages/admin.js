let orderData = [];

// 初始化
function init() {
  getOrders();
}
init();

// 取得訂單
function getOrders() {
  adminInstance
    .get("orders")
    .then((res) => {
      orderData = res.data.orders;
      orderData.sort((a, b) => b.createdAt - a.createdAt);
      renderOrders();
      // calcProductTitle();
      calcProductCategory();
    })
    .catch((err) => {
      console.log(err);
    });
}

// 渲染訂單
const orderPageTableBody = document.querySelector(".orderPage-table tbody");
const charts = document.querySelector(".charts");

function renderOrders() {
  let str = "";
  if (orderData.length === 0) {
    orderPageTableBody.innerHTML = "無訂單";
    charts.style.display = "none";

    return;
  }

  orderData.forEach((order) => {
    let productStr = "";
    order.products.forEach((product) => {
      productStr += `<p>${product.title} x ${product.quantity}</p>`;
    });
    str += `<tr data-id="${order.id}">
              <td class="fz-8">${order.id}</td>
              <td>
                <p>${order.user.name}</p>
                <p>${order.user.tel}</p>
              </td>
              <td>${order.user.address}</td>
              <td>${order.user.email}</td>
              <td class="noWrap fz-10">
                ${productStr}
              </td>
              <td>${formatTime(order.createdAt)}</td>
              <td class="orderStatus noWrap">
                <a href="#" >${
                  order.paid
                    ? `<span style="color:green" class="isPaid">已處理</span>`
                    : `<span style="color:red" class="isPaid">未處理</span>`
                }</a>
              </td>
              <td>
                <input type="button" class="delSingleOrder-Btn" value="刪除">
              </td>
            </tr>`;
  });
  orderPageTableBody.innerHTML = str;
}

// 日期格式化
function formatTime(timestamp) {
  const time = new Date(timestamp * 1000);
  // 方法一 ，適合有特殊需求，可隨意組合
  // return `${time.getFullYear()}/${time.getMonth() + 1}/${String(time.getDate()).padStart(2, 0)} ${String(
  //   time.getHours()
  // ).padStart(2, 0)}:${String(time.getMinutes())}:${String(time.getSeconds())}`;

  // 方法二
  return time.toLocaleString("zh-TW", { hour12: false });
}

// 刪除單筆訂單
function deleteSingleOrder(id) {
  adminInstance
    .delete(`orders/${id}`)
    .then((res) => {
      orderData = res.data.orders;
      renderOrders();
      calcProductCategory();
    })
    .catch((err) => {
      console.log(err);
    });
}

// 刪除全部訂單
const discardAllBtn = document.querySelector(".discardAllBtn");

function deleteAllOrder() {
  adminInstance
    .delete("orders")
    .then((res) => {
      orderData = res.data.orders;
      renderOrders();
    })
    .catch((err) => {
      console.log(err);
    });
}

// 監聽"清除全部訂單"btn
discardAllBtn.addEventListener("click", (e) => {
  e.preventDefault();
  deleteAllOrder();
});

// 修改訂單狀態
function updateOrder(id) {
  let result = {};
  orderData.forEach((order) => {
    if (order.id === id) {
      result = order;
    }
  });
  const data = {
    data: {
      id,
      paid: !result.paid,
    },
  };
  adminInstance
    .put("orders", data)
    .then((res) => {
      orderData = res.data.orders;
      renderOrders();
    })
    .catch((err) => {
      console.log(err);
    });
}

// 監聽刪除單一訂單btn的父層(tbody)
orderPageTableBody.addEventListener("click", (e) => {
  const id = e.target.closest("tr").getAttribute("data-id");
  if (e.target.classList.contains("delSingleOrder-Btn")) {
    deleteSingleOrder(id);
  }
  if (e.target.classList.contains("isPaid")) {
    e.preventDefault();
    updateOrder(id);
  }
});

// 全產品類別營收比重-資料處理
function calcProductCategory() {
  const resultObj = {};
  orderData.forEach((order) => {
    order.products.forEach((product) => {
      if (resultObj[product.category] === undefined) {
        resultObj[product.category] = product.price * product.quantity;
      } else {
        resultObj[product.category] += product.price * product.quantity;
      }
    });
  });
  console.log(`calcProductCategory-${Object.entries(resultObj)}`);
  renderChart(Object.entries(resultObj));
}

// 全品項營收比重-資料處理
function calcProductTitle() {
  const resultObj = {};
  orderData.forEach((order) => {
    order.products.forEach((product) => {
      if (resultObj[product.title] === undefined) {
        resultObj[product.title] = product.price * product.quantity;
      } else {
        resultObj[product.title] += product.price * product.quantity;
      }
    });
  });
  const resultArr = Object.entries(resultObj);
  const sortResultArr = resultArr.sort((a, b) => b[1] - a[1]);
  const rankOfThree = [];
  let otherTotal = 0;
  sortResultArr.forEach((product, index) => {
    if (index <= 2) {
      rankOfThree.push(product);
    }
    if (index > 2) {
      otherTotal += product[1];
    }
  });
  if (sortResultArr.length > 3) {
    rankOfThree.push[("其他", otherTotal)];
  }
  renderChart(rankOfThree);
}

// C3.js

let chart = c3.generate({
  bindto: "#chart",
  data: {
    type: "pie",
    columns: [],
  },
  color: { pattern: ["#DACBFF", "#9D7FEA", "#5434A7", "#301E5F"] },
});
function renderChart(data) {
  console.log(data);
  chart.load({
    columns: data,
    unload: true,
  });
}

// 圖表切換
const changeBtn = document.querySelectorAll(".change-btn");
const sectionTitle = document.querySelector(".section-title");

changeBtn.forEach((btn) => {
  btn.addEventListener("click", () => {
    changeBtn.forEach((item) => {
      item.classList.remove("active");
    });
    btn.classList.add("active");

    const title = btn.dataset.title;
    sectionTitle.textContent = title;

    if (title === "全產品類別營收") {
      calcProductCategory();
    }
    if (title === "全品項營收") {
      calcProductTitle();
    }
  });
});
