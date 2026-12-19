/**
 * Khung thanh toán payOS ở trang đặt hàng thành công: nhúng trang thanh toán payOS (iframe),
 * báo "đã thanh toán" khi payOS gửi sự kiện payment_response.
 *
 * Phần tử được tạo bằng DOM (không ghép chuỗi HTML) để dữ liệu không bao giờ thành mã HTML/JS.
 */
(function () {
  "use strict";

  var data = window.payos_checkout_data || {};
  var content = document.getElementById("payos-checkout-container");
  if (!content) {
    return;
  }

  var isMobileScreen = /Android|webOS|iPhone|iPad|iPod|BlackBerry|Windows Phone/i.test(navigator.userAgent);
  content.style.height = isMobileScreen ? "620px" : "340px";
  content.style.width = "100%";

  var beforeUnloadHandler = function (e) {
    e.preventDefault();
    e.returnValue = true;
  };

  function showUI(message, icon, isError) {
    var wrap = document.createElement("div");
    wrap.style.cssText = "display:flex;flex-direction:column;justify-content:center;align-items:center;height:100%";
    var box = document.createElement("div");
    box.style.cssText = "text-align:center;padding:20px";
    var img = document.createElement("img");
    img.src = icon || "";
    img.alt = "";
    img.style.cssText = "width:50px;height:50px;margin-bottom:10px";
    var text = document.createElement("p");
    text.style.cssText = "font-size:20px;color:" + (isError ? "#D32F2F" : "#6655ff");
    text.textContent = message || "";
    box.appendChild(img);
    box.appendChild(text);
    wrap.appendChild(box);
    content.replaceChildren(wrap);
  }

  function parseJson(value) {
    if (typeof value !== "string" || !value) {
      return null;
    }
    try {
      return JSON.parse(value);
    } catch (e) {
      return null;
    }
  }

  function showPaymentLink() {
    var checkoutUrl;
    try {
      checkoutUrl = new URL(data.checkout_url);
    } catch (e) {
      showUI(data.error_message, data.icon, true);
      return;
    }
    if (checkoutUrl.protocol !== "https:" || checkoutUrl.hostname !== "pay.payos.vn") {
      showUI(data.error_message, data.icon, true);
      return;
    }
    checkoutUrl.searchParams.set("redirect_uri", data.redirect_url || "");

    window.addEventListener("beforeunload", beforeUnloadHandler);
    window.addEventListener("message", function (event) {
      if (event.origin !== checkoutUrl.origin) {
        return;
      }
      var eventData = parseJson(event.data);
      if (!eventData || eventData.type !== "payment_response") {
        return;
      }
      if (eventData.data && eventData.data.status === "PAID") {
        window.removeEventListener("beforeunload", beforeUnloadHandler);
        showUI(data.message, data.icon, false);
        if (data.refresh_when_paid === "yes") {
          setTimeout(function () {
            window.location.reload();
          }, 5000);
        }
      }
    });

    var iframe = document.createElement("iframe");
    iframe.id = "payos-checkout";
    iframe.src = checkoutUrl.toString();
    iframe.setAttribute("allow", "clipboard-read; clipboard-write");
    content.replaceChildren(iframe);
    setTimeout(function () {
      content.scrollIntoView({ behavior: "smooth" });
    }, 500);
  }

  switch (data.status) {
    case "PENDING":
      showPaymentLink();
      break;
    case "PAID":
      showUI(data.message, data.icon, false);
      break;
    case "ERROR":
      showUI(data.message, data.icon, true);
      break;
    default:
      var loading = document.createElement("div");
      loading.id = "payos-checkout-loading-container";
      var inner = document.createElement("div");
      inner.id = "payos-checkout-loading";
      var loader = document.createElement("div");
      loader.id = "loader-payos";
      var text = document.createElement("p");
      text.textContent = data.message || "";
      inner.appendChild(loader);
      inner.appendChild(text);
      loading.appendChild(inner);
      content.replaceChildren(loading);
  }
})();
