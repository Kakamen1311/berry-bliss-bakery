/* =========================================================
   BERRY BLISS BAKERY - FILE JAVASCRIPT DUY NHẤT CHO CẢ 5 TRANG
   Mỗi chức năng là một hàm nhỏ. Hàm nào cũng kiểm tra trước:
   nếu trang KHÔNG có phần tử cần dùng thì dừng (return) ngay,
   nhờ vậy một file chạy được cho cả 5 trang mà không báo lỗi.
   File được nạp bằng <script defer> nên HTML đã sẵn sàng khi chạy.
   ========================================================= */


/* ---------------------------------------------------------
   1. MENU HAMBURGER (mọi trang, chỉ thấy trên mobile/tablet)
   --------------------------------------------------------- */
function initNavToggle() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector("#main-nav");
  if (!toggle || !nav) return;

  // Mở hoặc đóng menu, đồng thời cập nhật aria-expanded cho trình đọc màn hình
  function setMenu(isOpen) {
    nav.classList.toggle("nav--open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Đóng menu" : "Mở menu");
  }

  // Bấm nút: đảo trạng thái hiện tại
  toggle.addEventListener("click", function () {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    setMenu(!isOpen);
  });

  // Bấm vào một liên kết trong menu: đóng menu
  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      setMenu(false);
    });
  });

  // Nhấn phím Esc: đóng menu và đưa focus về nút hamburger
  document.addEventListener("keydown", function (event) {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    if (event.key === "Escape" && isOpen) {
      setMenu(false);
      toggle.focus();
    }
  });
}


/* ---------------------------------------------------------
   2. LỌC THẺ SẢN PHẨM THEO TAB (menu.html)
   Mỗi thẻ có data-category="banh-mi" | "banh-ngot" | "theo-mua" | "do-uong".
   Mỗi nút tab có data-filter="all" hoặc một giá trị category ở trên.
   --------------------------------------------------------- */
function initMenuFilter() {
  const buttons = document.querySelectorAll(".filter__btn");
  const items = document.querySelectorAll("#menu-grid [data-category]");
  const status = document.querySelector("#filter-status");
  if (buttons.length === 0 || items.length === 0) return;

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      const filter = button.dataset.filter;
      let visibleCount = 0;

      // Ẩn/hiện từng thẻ: hiện nếu chọn "Tất cả" hoặc đúng danh mục
      items.forEach(function (item) {
        const isMatch = filter === "all" || item.dataset.category === filter;
        item.hidden = !isMatch;
        if (isMatch) visibleCount++;
      });

      // Tô sáng tab đang chọn (class cho CSS, aria-pressed cho trình đọc màn hình)
      buttons.forEach(function (btn) {
        const isActive = btn === button;
        btn.classList.toggle("filter__btn--active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      });

      // Thông báo số món đang hiển thị (vùng aria-live sẽ được đọc lên)
      if (status) {
        status.textContent = "Đang hiển thị " + visibleCount + " món.";
      }
    });
  });
}


/* ---------------------------------------------------------
   3. ACCORDION FAQ (contact.html)
   Nút câu hỏi có aria-expanded và aria-controls trỏ tới id của câu trả lời.
   --------------------------------------------------------- */
function initAccordion() {
  const triggers = document.querySelectorAll(".accordion__trigger");
  if (triggers.length === 0) return;

  triggers.forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      const panel = document.getElementById(trigger.getAttribute("aria-controls"));
      if (!panel) return;

      const isOpen = trigger.getAttribute("aria-expanded") === "true";
      trigger.setAttribute("aria-expanded", String(!isOpen));
      panel.hidden = isOpen; // đang mở thì ẩn đi, đang đóng thì hiện ra
    });
  });
}


/* ---------------------------------------------------------
   4. NÚT TĂNG / GIẢM SỐ LƯỢNG (contact.html) - tối thiểu 1
   --------------------------------------------------------- */
function initQuantity() {
  const input = document.querySelector("#so-luong");
  const buttons = document.querySelectorAll(".qty__btn");
  if (!input || buttons.length === 0) return;

  const min = Number(input.min) || 1;
  const max = Number(input.max) || 50;

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      let value = parseInt(input.value, 10);
      if (isNaN(value)) value = min;

      if (button.dataset.action === "increase") value++;
      if (button.dataset.action === "decrease") value--;

      // Giữ giá trị trong khoảng [min, max]
      if (value < min) value = min;
      if (value > max) value = max;
      input.value = value;
      showError(input, "");
    });
  });
}


/* ---------------------------------------------------------
   5. NGÀY NHẬN BÁNH: min = hôm nay + 2 ngày (đặt trước 24–48 giờ)
   --------------------------------------------------------- */

// Đổi đối tượng Date thành chuỗi "YYYY-MM-DD" theo giờ máy người dùng.
// (Không dùng toISOString() vì hàm đó tính theo giờ UTC, ở Việt Nam
//  trước 7 giờ sáng sẽ bị lệch một ngày.)
function formatDateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

function getMinPickupDate() {
  const date = new Date();
  date.setDate(date.getDate() + 2);
  return formatDateValue(date);
}

function initMinDate() {
  const dateInput = document.querySelector("#ngay-nhan");
  if (!dateInput) return;
  dateInput.min = getMinPickupDate();
}


/* ---------------------------------------------------------
   6. KIỂM TRA FORM ĐẶT BÁNH (contact.html)
   Không có backend: khi hợp lệ thì chặn gửi, hiện khung xác nhận.
   --------------------------------------------------------- */

// Hiện (hoặc xóa) lỗi ngay dưới ô nhập
function showError(field, message) {
  const errorBox = document.getElementById(field.id + "-error");
  if (errorBox) errorBox.textContent = message;

  if (message) {
    field.classList.add("form__input--invalid");
    field.setAttribute("aria-invalid", "true");
  } else {
    field.classList.remove("form__input--invalid");
    field.removeAttribute("aria-invalid");
  }
}

// Mỗi hàm nhận vào ô nhập, trả về chuỗi lỗi ("" nghĩa là hợp lệ)
const validators = {
  "ho-ten": function (field) {
    if (field.value.trim() === "") return "Vui lòng nhập họ và tên.";
    return "";
  },
  "so-dien-thoai": function (field) {
    // Bỏ khoảng trắng, dấu chấm, gạch ngang mà người dùng có thể gõ
    const phone = field.value.replace(/[\s.-]/g, "");
    if (phone === "") return "Vui lòng nhập số điện thoại.";
    // ^0: bắt đầu bằng số 0; \d{9}$: thêm đúng 9 chữ số nữa -> tổng 10 số
    if (!/^0\d{9}$/.test(phone)) return "Số điện thoại gồm 10 chữ số và bắt đầu bằng 0.";
    return "";
  },
  "email": function (field) {
    const email = field.value.trim();
    if (email === "") return ""; // email không bắt buộc
    // Dạng chung: chữ@chữ.chữ, không có khoảng trắng
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Email chưa đúng định dạng (ví dụ: ten@gmail.com).";
    return "";
  },
  "ngay-nhan": function (field) {
    if (field.value === "") return "Vui lòng chọn ngày nhận bánh.";
    // Chuỗi "YYYY-MM-DD" so sánh được trực tiếp theo thứ tự thời gian
    if (field.value < getMinPickupDate()) return "Vui lòng chọn ngày từ " + formatDisplayDate(getMinPickupDate()) + " trở đi (đặt trước ít nhất 48 giờ).";
    return "";
  },
  "so-luong": function (field) {
    const value = Number(field.value);
    if (!Number.isInteger(value) || value < 1) return "Số lượng tối thiểu là 1.";
    return "";
  },
  "dong-y": function (field) {
    if (!field.checked) return "Vui lòng đồng ý để tiệm liên hệ xác nhận đơn.";
    return "";
  }
};

// Đổi "2026-12-19" thành "19/12/2026" để hiển thị cho người Việt
function formatDisplayDate(value) {
  const parts = value.split("-");
  return parts[2] + "/" + parts[1] + "/" + parts[0];
}

// Kiểm tra một ô, trả về true nếu hợp lệ
function validateField(field) {
  const check = validators[field.id];
  if (!check) return true;
  const message = check(field);
  showError(field, message);
  return message === "";
}

// Tạo một dòng "Nhãn: giá trị" trong bảng tóm tắt (dùng textContent để an toàn)
function addSummaryRow(list, label, value) {
  const row = document.createElement("div");
  row.className = "form-success__row";

  const dt = document.createElement("dt");
  dt.textContent = label;
  const dd = document.createElement("dd");
  dd.textContent = value;

  row.appendChild(dt);
  row.appendChild(dd);
  list.appendChild(row);
}

// Hiện khung "Đã tiếp nhận" kèm tóm tắt thông tin vừa nhập
function showSuccess(form, successBox) {
  const summary = successBox.querySelector("#success-summary");
  const typeSelect = form.querySelector("#loai-banh");
  const size = form.querySelector('input[name="kich-thuoc"]:checked');
  const email = form.querySelector("#email").value.trim();
  const note = form.querySelector("#loi-nhan").value.trim();

  summary.innerHTML = ""; // xóa tóm tắt cũ (nếu gửi lần 2)
  addSummaryRow(summary, "Họ và tên:", form.querySelector("#ho-ten").value.trim());
  addSummaryRow(summary, "Số điện thoại:", form.querySelector("#so-dien-thoai").value.trim());
  addSummaryRow(summary, "Email:", email || "Không cung cấp");
  addSummaryRow(summary, "Loại bánh:", typeSelect.value ? typeSelect.options[typeSelect.selectedIndex].text : "Chưa chọn");
  addSummaryRow(summary, "Ngày nhận:", formatDisplayDate(form.querySelector("#ngay-nhan").value));
  addSummaryRow(summary, "Kích thước:", size ? size.value : "Chưa chọn");
  addSummaryRow(summary, "Số lượng:", form.querySelector("#so-luong").value);
  addSummaryRow(summary, "Lời nhắn:", note || "Không có");

  successBox.hidden = false;
  // Cuộn tới khung xác nhận rồi đưa focus vào để trình đọc màn hình đọc nội dung
  successBox.scrollIntoView({ behavior: "smooth", block: "center" });
  successBox.focus({ preventScroll: true });
}

function initOrderForm() {
  const form = document.querySelector("#dat-banh");
  const successBox = document.querySelector("#form-success");
  if (!form || !successBox) return;

  // Lấy các ô cần kiểm tra dựa theo danh sách validators ở trên
  const fields = Object.keys(validators)
    .map(function (id) { return form.querySelector("#" + id); })
    .filter(function (field) { return field !== null; });

  // Kiểm tra ngay khi người dùng rời khỏi ô (blur) hoặc thay đổi lựa chọn
  fields.forEach(function (field) {
    field.addEventListener("blur", function () {
      validateField(field);
    });
    field.addEventListener("change", function () {
      validateField(field);
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault(); // không gửi đi đâu cả (chưa có backend)

    let firstInvalid = null;
    fields.forEach(function (field) {
      const isValid = validateField(field);
      if (!isValid && firstInvalid === null) firstInvalid = field;
    });

    // Có lỗi: ẩn khung thành công (nếu đang hiện) và đưa con trỏ tới ô lỗi đầu tiên
    if (firstInvalid) {
      successBox.hidden = true;
      firstInvalid.focus();
      return;
    }

    showSuccess(form, successBox);
    form.reset();     // xóa dữ liệu đã nhập để sẵn sàng cho yêu cầu mới
    initMinDate();    // giữ lại giới hạn ngày tối thiểu
  });
}


/* ---------------------------------------------------------
   KHỞI CHẠY: gọi tất cả các hàm. Hàm nào không có phần tử
   tương ứng trên trang hiện tại sẽ tự bỏ qua.
   --------------------------------------------------------- */
initNavToggle();
initMenuFilter();
initAccordion();
initQuantity();
initMinDate();
initOrderForm();
