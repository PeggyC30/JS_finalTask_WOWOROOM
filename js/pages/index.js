// 初始化
function init() {
  getProduct();
  getCart();
}

init();

// 取得  產品列表
let productData = [];

function getProduct() {
  axios
    .get(`${customerApi}products`)
    .then((res) => {
      productData = res.data.products;
      renderProduct(productData);
    })
    .catch((err) => {
      console.log(err);
    });
}

// 渲染  產品列表
const productWrap = document.querySelector(".productWrap");

function renderProduct(data) {
  let str = "";
  data.forEach((item) => {
    str += `<li class="productCard">
          <h4 class="productType">新品</h4>
          <img
            src="${item.images}"
            alt=""
          />
          <a href="#" class="addCardBtn" data-id=${item.id}>加入購物車</a>
          <h3>${item.title}</h3>
          <del class="originPrice">NT$${formatNumber(item.origin_price)}</del>
          <p class="nowPrice">NT$${formatNumber(item.price)}</p>
        </li>
        `;
  });
  productWrap.innerHTML = str;
}

// 篩選產品
const productSelect = document.querySelector(".productSelect");
productSelect.addEventListener("change", (e) => {
  filterProduct(e.target.value);
});

function filterProduct(value) {
  const result = [];
  productData.forEach((item) => {
    if (item.category === value) {
      result.push(item);
    } else if (value === "全部") {
      result.push(item);
    }
  });
  renderProduct(result);
}

// 購物車
// 取得  購物車資料
let cartData = [];
let cartPriceFinalTotal = 0;

function getCart() {
  axios
    .get(`${customerApi}carts`)
    .then((res) => {
      cartData = res.data.carts;
      cartPriceFinalTotal = res.data.finalTotal;
      renderCart();
    })
    .catch((err) => {
      console.log(err);
    });
}

// 渲染  購物車資料
const shoppingCartTableBody = document.querySelector(".shoppingCart-table tbody");
const shoppingCartTableFoot = document.querySelector(".shoppingCart-table tfoot");
const shoppingCartTableFootPriceTotal = document.querySelector(".shoppingCart-table tfoot .priceTotal");

function renderCart() {
  if (cartData.length === 0) {
    shoppingCartTableBody.innerHTML = "無商品";
    shoppingCartTableFootPriceTotal.innerHTML = 0;
    discardAllBtn.style.display = "none";
    // shoppingCartTableFoot.innerHTML = "";
    return;
  }
  let str = "";
  cartData.forEach((item) => {
    str += `<tr data-id="${item.id}">
              <td>
                <div class="cardItem-title">
                  <img src="${item.product.images}" alt="" />
                  <p>${item.product.title}</p>
                </div>
              </td>
              <td>NT$${formatNumber(item.product.origin_price)}</td>
              <td><button type="button" class="minusBtn"> - </button>${
                item.quantity
              }<button type="button" class="addBtn"> + </button></td>
              <td>NT$${formatNumber(item.product.price)}</td>
              <td class="discardBtn">
                <a href="#" class="material-icons del" > clear </a>
              </td>
            </tr>`;
  });

  discardAllBtn.style.display = "inline-block";
  shoppingCartTableBody.innerHTML = str;
  shoppingCartTableFootPriceTotal.innerHTML = `NT$${formatNumber(cartPriceFinalTotal)}`;
}

// 加入購物車
function addCart(id) {
  const addCardBtn = document.querySelectorAll(".addCardBtn");
  addCardBtn.forEach((item) => {
    item.classList.add("disabled");
  });
  const data = {
    data: {
      productId: id,
      quantity: 1,
    },
  };
  axios
    .post(`${customerApi}carts`, data)
    .then((res) => {
      cartData = res.data.carts;
      cartPriceFinalTotal = res.data.finalTotal;
      renderCart();
      Toast.fire({
        icon: "success",
        title: "商品成功加入購物車",
      });
      addCardBtn.forEach((item) => {
        item.classList.remove("disabled");
      });
    })
    .catch((err) => {
      console.log(err);
    });
}

// 監聽產品列表("加入購物車"的父層)
productWrap.addEventListener("click", (e) => {
  e.preventDefault();
  console.log(e.target);
  if (e.target.classList.contains("addCardBtn")) {
    addCart(e.target.dataset.id);
  }
});

// 刪除所有購物車內容
const discardAllBtn = document.querySelector(".discardAllBtn");

function deleteAllCart() {
  axios
    .delete(`${customerApi}carts`)
    .then((res) => {
      cartData = res.data.carts;
      renderCart();
    })
    .catch((err) => {
      console.log(err);
    });
}

// 監聽"刪除所有品項"
discardAllBtn.addEventListener("click", (e) => {
  e.preventDefault();
  deleteAllCart();
});

// 刪除單一商品
function deleteCart(id) {
  Swal.fire({
    title: "確定要移除商品?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "確定刪除!",
  }).then((result) => {
    if (result.isConfirmed) {
      axios
        .delete(`${customerApi}carts/${id}`)
        .then((res) => {
          cartData = res.data.carts;
          cartPriceFinalTotal = res.data.finalTotal;
          renderCart();
          Swal.fire({
            title: "成功移除商品!",
            text: "Your file has been deleted.",
            icon: "success",
          });
        })
        .catch((err) => {
          console.log(err);
        });
    }
  });
}

//編輯產品數量
function updateCart(id, qty) {
  const data = {
    data: {
      id,
      quantity: qty,
    },
  };
  axios
    .patch(`${customerApi}carts`, data)
    .then((res) => {
      cartData = res.data.carts;
      cartPriceFinalTotal = res.data.finalTotal;
      renderCart();
    })
    .catch((err) => {
      console.log(err);
    });
}

// 監聽購物車Body("刪除單一商品"、- + 的父層tr)
shoppingCartTableBody.addEventListener("click", (e) => {
  e.preventDefault();
  id = e.target.closest("tr").getAttribute("data-id");
  qty = Number(e.target.closest("tr").querySelectorAll("td")[2].childNodes[1].textContent.trim());

  if (e.target.classList.contains("del")) {
    deleteCart(id);
  }
  if (e.target.classList.contains("addBtn")) {
    qty += 1;
    updateCart(id, qty);
  }
  if (e.target.classList.contains("minusBtn")) {
    qty -= 1;
    if (qty < 1) {
      deleteCart(id);
    } else {
      updateCart(id, qty);
    }
  }
});

// 送出訂單
const orderInfoBtn = document.querySelector(".orderInfo-btn");
const orderInfoForm = document.querySelector(".orderInfo-form");

const customerName = document.querySelector("#customerName");
const customerPhone = document.querySelector("#customerPhone");
const customerEmail = document.querySelector("#customerEmail");
const customerAddress = document.querySelector("#customerAddress");
const tradeWay = document.querySelector("#tradeWay");

function sendOrder() {
  if (cartData.length === 0) {
    alert("購物車無商品");
    return;
  }
  if (checkForm()) {
    // alert("必填");
    return;
  }

  let data = {
    data: {
      user: {
        name: customerName.value.trim(),
        tel: customerPhone.value.trim(),
        email: customerEmail.value.trim(),
        address: customerAddress.value.trim(),
        payment: tradeWay.value,
      },
    },
  };
  axios
    .post(`${customerApi}orders`, data)
    .then((res) => {
      orderInfoForm.reset();
      getCart();
      Swal.fire("訂單送出成功!");
    })
    .catch((err) => {
      console.log(err);
    });
}

//監聽"送出預訂資料"btn
orderInfoBtn.addEventListener("click", (e) => {
  e.preventDefault();

  sendOrder();
});

// 驗證表單欄位
function checkForm() {
  const orderInfoMessage = document.querySelectorAll(".orderInfo-message");
  orderInfoMessage.forEach((p) => {
    p.textContent = "";
  });
  const constraints = {
    姓名: {
      presence: { message: "^必填姓名" },
    },
    電話: {
      presence: { message: "^必填電話" },
    },
    Email: {
      presence: { message: "^必填信箱" },
      email: { message: "^請輸入正確的信箱格式" },
    },
    寄送地址: {
      presence: { message: "^必填地址" },
    },
  };
  const error = validate(orderInfoForm, constraints);
  if (error) {
    console.log(error);
    const errorArr = Object.keys(error);

    errorArr.forEach(function (item) {
      const messageP = document.querySelector(`[data-message="${item}"]`);
      messageP.textContent = error[item][0];
    });
  }
  return error;
}

// 價錢千分比符號
function formatNumber(number) {
  let parts = number.toString().split("."); // 分割整數和小數部分
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ","); // 格式化整數部分
  return parts.length > 1 ? parts.join(".") : parts[0]; // 拼接小數部分
}
