(function () {
  var TEXT = "简约api中转站导航";
  var URL = "https://www.veridrop.cn";

  var bar = document.createElement("a");
  bar.id = "veridrop-bar";
  bar.href = URL;
  bar.target = "_blank";
  bar.rel = "noopener noreferrer";
  var label = document.createElement("span");
  label.textContent = TEXT;
  var pill = document.createElement("span");
  pill.className = "veridrop-bar__url";
  pill.textContent = "www.veridrop.cn";
  bar.appendChild(label);
  bar.appendChild(pill);
  document.body.insertBefore(bar, document.body.firstChild);
  var spacer = document.createElement("div");
  spacer.id = "veridrop-bar-spacer";
  spacer.setAttribute("aria-hidden", "true");
  bar.insertAdjacentElement("afterend", spacer);
  function syncBarHeight() {
    var height = bar.offsetHeight + "px";
    document.documentElement.style.setProperty("--veridrop-bar-h", height);
    spacer.style.height = height;
  }
  syncBarHeight();
  window.addEventListener("resize", syncBarHeight);

  var sheet = document.createElement("div");
  sheet.id = "veridrop-sheet";
  sheet.setAttribute("role", "dialog");
  sheet.setAttribute("aria-modal", "true");
  sheet.setAttribute("aria-label", TEXT);
  var mask = document.createElement("button");
  mask.type = "button";
  mask.className = "veridrop-sheet__mask";
  mask.setAttribute("aria-label", "关闭");
  var panel = document.createElement("div");
  panel.className = "veridrop-sheet__panel";
  var title = document.createElement("p");
  title.textContent = TEXT;
  var link = document.createElement("a");
  link.href = URL;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "www.veridrop.cn";
  var close = document.createElement("button");
  close.type = "button";
  close.className = "veridrop-sheet__close";
  close.textContent = "关闭";
  panel.appendChild(title);
  panel.appendChild(link);
  panel.appendChild(close);
  sheet.appendChild(mask);
  sheet.appendChild(panel);
  // Static edition: the permanent Veridrop link is visible in the page.

  function dismiss() {
    if (sheet.parentNode) sheet.parentNode.removeChild(sheet);
  }
  mask.addEventListener("click", dismiss);
  close.addEventListener("click", dismiss);

  function fieldValue(form, name) {
    var el = form.querySelector('[name="' + name + '"]');
    return el ? String(el.value || "") : "";
  }

  function checkedValues(form, name) {
    return Array.prototype.map.call(
      form.querySelectorAll('input[name="' + name + '"]:checked'),
      function (el) { return el.value; }
    );
  }

  function show(form, ok, message) {
    var err = form.querySelector(".form-error");
    var status = form.querySelector(".form-status");
    if (ok) {
      if (err) {
        err.hidden = true;
        err.textContent = "";
      }
      if (status) status.textContent = message;
      return;
    }
    if (status) status.textContent = "";
    if (err) {
      err.hidden = false;
      err.textContent = message;
    }
  }

  document.addEventListener("submit", function (event) {
    var form = event.target;
    if (!form || !form.getAttribute || form.getAttribute("data-mail") !== "submit") return;
    event.preventDefault();
    var models = checkedValues(form, "model").join("、");
    var pay = checkedValues(form, "pay_option").join("、");
    var modelsInput = form.querySelector('input[name="models"]');
    var payInput = form.querySelector('input[name="pay"]');
    if (modelsInput) modelsInput.value = models;
    if (payInput) payInput.value = pay;
    var fields = {
      name: fieldValue(form, "name").trim(),
      url: fieldValue(form, "url").trim(),
      contact: fieldValue(form, "contact").trim(),
      api: fieldValue(form, "api").trim(),
      models: models,
      pay: pay,
      price: fieldValue(form, "price").trim(),
      summary: fieldValue(form, "summary").trim(),
      note: fieldValue(form, "note").trim(),
      test_account: fieldValue(form, "test_account").trim(),
      test_secret: fieldValue(form, "test_secret").trim(),
      test_login: fieldValue(form, "test_login").trim(),
      hp_field: fieldValue(form, "hp_field").trim()
    };
    if (fields.hp_field) {
      show(form, true, "收录申请已发到邮箱，我们会查看。");
      return;
    }
    if (!fields.name || !fields.url || !fields.contact) {
      show(form, false, "请填写站点名称、站点网址和联系方式。");
      return;
    }
    var button = form.querySelector('button[type="submit"]');
    if (button) button.disabled = true;
    var root = document.documentElement.getAttribute("data-root") || "";
    fetch(root + "api/mail", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "submit", fields: fields })
    }).then(function (res) {
      if (res.status === 400) {
        show(form, false, "请填写站点名称、站点网址和联系方式。");
        return;
      }
      if (res.status === 429) {
        show(form, false, "提交过于频繁，请十分钟后再试。");
        return;
      }
      if (!res.ok) throw new Error("send");
      show(form, true, "收录申请已发到邮箱，我们会查看。");
    }).catch(function () {
      show(form, false, "发送失败。请用 python server.py 打开本站，或直接发邮件到 2201219073@qq.com。");
    }).then(function () {
      if (button) button.disabled = false;
    });
  }, true);
})();
