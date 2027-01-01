"""Exercise four real sessions against a disposable local RetailFlow instance.

Uses real APIs and emailed codes. Optional history testing seeds synthetic sales. Run only on a fresh
local test database and private Mailpit. See backend/README.md for setup.
"""

import json
import os
import re
import time
from pathlib import Path
from urllib.request import urlopen

from playwright.sync_api import expect, sync_playwright

if os.getenv("RF_LIVE_TEST") != "1":
    raise SystemExit("Use RF_LIVE_TEST=1 only with disposable local services.")
BASE = os.getenv("RF_ORIGIN", "http://localhost:3000")
assert BASE in ("http://127.0.0.1:3000", "http://localhost:3000")
MAIL = "http://127.0.0.1:8026/api/v1/"
admin_email = os.getenv("RETAILFLOW_ADMIN_EMAIL", "admin@retailflow.test")
assert admin_email.endswith("@retailflow.test")
used = set()


def mail_json(path):
    with urlopen(MAIL + path, timeout=4) as response:
        return json.load(response)


def message(email, pattern):
    for _ in range(40):
        for m in mail_json("messages")["messages"]:
            if m["ID"] in used or email not in [r["Address"] for r in m["To"]]:
                continue
            body = mail_json("message/" + m["ID"])["Text"]
            match = re.search(pattern, body)
            if match:
                used.add(m["ID"])
                return match[1]
        time.sleep(0.25)
    raise AssertionError("Expected email was not delivered to " + email)


def visit(page, path):
    page.goto(BASE + path, wait_until="domcontentloaded")
    page.wait_for_selector("h1")
    expect(page).to_have_url(BASE + path)


def send(page, control, suffix, method="POST"):
    def matches(r):
        return r.request.method == method and r.url.split("?")[0].endswith(suffix)

    with page.expect_response(matches) as response:
        control.click()
    r = response.value
    print(method, suffix, r.status, flush=True)
    assert r.ok, (suffix, r.status, r.text()[:180])
    return r


def button(page, name):
    return page.get_by_role("button", name=name, exact=True)


def submit(page, suffix):
    return send(page, page.locator("form button[type=submit]").first, suffix)


def login(page, email, role):
    visit(page, "/login")
    page.fill("input[type=email]", email)
    submit(page, "/auth/code")
    page.fill("#otp", message(email, r"code is: (\d{6})"))
    submit(page, "/auth/verify")
    page.wait_for_url(BASE + "/" + role)
    page.wait_for_selector("h1")
    page.reload(wait_until="domcontentloaded")
    page.wait_for_selector("h1")
    session = read(page, "/auth/session")
    assert session["role"] == role.upper()
    print("Verified", role, "session after reload")
    return session


def read(page, path):
    response = page.request.get(BASE + "/api" + path)
    assert response.ok, (path, response.status)
    return response.json()


def accept(page, email):
    token = message(email, r"#token=([a-zA-Z0-9_-]{43})")
    page.goto(BASE + "/invitations/accept#token=" + token, wait_until="networkidle")
    send(
        page,
        page.locator("button").filter(has_text="Accept").first,
        "/onboarding/accept",
    )


def form(page, **fields):
    for key, value in fields.items():
        el = page.locator('[name="' + key + '"]').first
        if el.evaluate("e => e.tagName") == "SELECT":
            el.select_option(value=value)
        else:
            el.fill(value)


def verify_history(a, m, s, c, supplier, sale):
    import sys

    sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "scripts"))
    from history_demo import populate

    port = int(os.environ.get("RF_HISTORY_PORT", "5432"))
    branch = populate(port)
    assert populate(port) == branch
    base = "/intelligence/" + branch
    for page in (a, m):
        visit(page, "/intelligence/forecasting")
        expect(page.get_by_label("Store", exact=True)).to_have_value(
            branch, timeout=20000
        )
        page.get_by_text("Compare models").click()
        expect(page.get_by_text("autoregression", exact=True).first).to_be_visible()
        expect(page.get_by_text(re.compile("Last 4 weeks · MAE"))).to_be_visible()
        assert len(read(page, base + "/performance")) == 30
    expect(button(a, "Generate daily recommendations")).to_have_count(0)
    with a.expect_download() as download:
        a.get_by_text("Export annual CSV").click()
    assert len(download.value.path().read_text().splitlines()) >= 365
    visit(m, "/intelligence/seasonal-demand")
    m.get_by_text("Monthly totals").click()
    expect(m.get_by_text("Mon", exact=True)).to_be_visible()
    visit(m, "/intelligence/pricing")
    response = send(
        m, button(m, "Generate daily recommendations"), base + "/recommendations"
    )
    records = response.json()
    assert len(records) == 30

    def choose(kind, action, index=0):
        r = [x for x in records if x["kind"] == kind][index]
        name = next(x["name"] for x in read(m, base + "/history") if x["id"] == r["id"])
        row = m.locator("#review-top tr").filter(has=m.get_by_text(name, exact=True))
        button(row, "Review").click()
        path = base + "/recommendations/" + r["id"] + "/"
        if action == "reject":
            m.get_by_placeholder("Reason required for rejection").fill("Demo review")
            send(m, button(m, "Reject"), path + "reject")
            expect(row).to_contain_text("rejected", timeout=15000)
            return
        send(m, button(m, "Approve"), path + "approve")
        expect(row).to_contain_text("approved", timeout=15000)
        expect(button(m, "Reject")).to_have_count(0, timeout=15000)
        button(row, "Review").click()
        if kind == "RESTOCK":
            m.get_by_label("Supplier", exact=True).select_option(supplier)
        result = send(
            m,
            button(m, "Apply price" if kind == "PRICE" else "Send purchase order"),
            path + "apply",
        ).json()
        expect(row).to_contain_text("applied", timeout=15000)
        return result

    choose("PRICE", "apply")
    visit(m, "/intelligence/restocking")
    choose("RESTOCK", "reject", 1)
    result = choose("RESTOCK", "apply")
    assert any(o["id"] == result["order_id"] for o in read(s, "/supplier/orders"))
    visit(a, "/intelligence/restocking")
    expect(a.get_by_text(result["order_id"], exact=True)).to_be_visible(timeout=15000)
    expect(button(a, "Review")).to_have_count(0)
    visit(c, "/cashier/invoices/" + sale["id"])
    with c.expect_download() as pdf:
        c.get_by_text("Download PDF").click()
    assert pdf.value.path().read_bytes().startswith(b"%PDF")
    visit(m, "/manager/analytics")
    with m.expect_download() as csv:
        m.get_by_text("Export CSV").click()
    assert "94.50" in csv.value.path().read_text()
    print(
        "PASS history import, product evaluation, seasonality, pricing, orders, rejection, exports and admin oversight"
    )


def run(browser):
    contexts = [browser.new_context() for _ in range(4)]
    a, m, s, c = [ctx.new_page() for ctx in contexts]
    for page in (a, m, s, c):
        page.set_default_timeout(45000)
        page.on(
            "dialog",
            lambda d: d.accept("Confirmed") if d.type == "prompt" else d.accept(),
        )
        page.on("pageerror", lambda e: print("Page error", str(e)[:120]))
    login(a, admin_email, "admin")
    if read(a, "/admin/stores") or len(read(a, "/admin/users")) != 1:
        raise RuntimeError("Use an empty disposable database")
    visit(a, "/admin/supplier-approvals")
    expect(a.get_by_text("No pending supplier applications")).to_be_visible()
    visit(a, "/admin/stores")
    form(a, code="BLR", name="Central")
    store = submit(a, "/admin/stores").json()["id"]
    visit(a, "/admin/settings")
    expect(a.locator("#currency")).to_be_enabled()
    expect(button(a, "Save Settings")).to_be_enabled()
    a.select_option("#currency", "INR")
    send(a, button(a, "Save Settings"), "/admin/settings", "PUT")
    assert read(a, "/admin/settings")["currency"] == "INR"
    form(a, name="GST", rate="5")
    tax = submit(a, "/admin/taxes").json()["id"]
    for p, role in [(m, "manager"), (c, "cashier")]:
        email = role + "@retailflow.test"
        visit(a, "/admin/users/invite")
        a.fill("#fullName", "Test " + role)
        a.fill("#inviteEmail", email)
        a.select_option("#role", role.upper())
        a.select_option("#store", store)
        submit(a, "/admin/invitations")
        accept(p, email)
        p.wait_for_url(BASE + "/login")
        assert store in login(p, email, role)["assignedStoreIds"]
    visit(s, "/register/supplier")
    vendor = "supplier@retailflow.test"
    for field, value in [
        ("Legal business name", "Local Dairy"),
        ("Primary contact person", "Test Vendor"),
        ("Business email", vendor),
        ("Phone number", "9876543210"),
        ("Street address", "Sample Road"),
        ("City", "Bengaluru"),
        ("State", "Karnataka"),
        ("Postal code", "560001"),
        ("Product categories", "Dairy"),
    ]:
        s.get_by_placeholder(field, exact=True).fill(value)
    s.locator("input[type=checkbox]").check()
    submit(s, "/onboarding/apply")
    accept(s, vendor)
    s.wait_for_url(BASE + "/pending-approval")
    visit(a, "/admin/supplier-approvals")
    supplier = read(a, "/admin/supplier-approvals")[0]["account_id"]
    send(a, button(a, "Approve"), "/admin/users/" + supplier + "/status", "PATCH")
    login(s, vendor, "supplier")
    visit(s, "/supplier/products")
    form(s, sku="MILK", name="Milk", price="40", available="yes")
    send(s, button(s, "Save offering"), "/supplier/products", "PUT")
    visit(m, "/manager/products/new")
    form(
        m,
        name="Milk",
        sku="MILK",
        barcode="123456789",
        category="Dairy",
        price="50",
        cost="40",
        taxId=tax,
        reorderLevel="4",
    )
    mp = "/manager/" + store
    cp = "/cashier/" + store
    product = submit(m, mp + "/products").json()["id"]
    m.wait_for_url(BASE + "/manager/products")
    visit(m, "/manager/suppliers/" + supplier)
    original_profile = read(s, "/supplier/profile")
    form(m, name="Dispatch desk", phone="7890123456")
    send(m, button(m, "Save branch contact"), mp + "/contacts/" + supplier, "PUT")
    assert read(m, mp + "/contacts")[0]["contact_name"] == "Dispatch desk"
    assert s.request.get(BASE + "/api" + mp + "/contacts").status == 403
    assert read(s, "/supplier/profile") == original_profile
    visit(m, "/manager/purchase-orders/new")
    form(m, supplierId=supplier, productId=product, quantity="5", unitCost="40")
    order = submit(m, mp + "/orders").json()["id"]
    m.wait_for_url(BASE + "/manager/purchase-orders")
    visit(s, "/supplier/orders/" + order)
    for step in ("ACCEPTED", "DISPATCHED", "DELIVERED"):
        send(s, button(s, step), "/supplier/orders/" + order, "PATCH")
    assert read(m, mp + "/products")[0]["stock"] == 0
    visit(m, "/manager/purchase-orders/" + order + "/receive")
    form(m, productId=product, accepted="5", damaged="0")
    submit(m, mp + "/orders/" + order + "/receive")
    assert read(m, mp + "/products")[0]["stock"] == 5
    visit(s, "/supplier/deliveries")
    button(s, "Supply history").click()
    expect(s.get_by_text(order, exact=True)).to_be_visible()
    visit(m, "/manager/promotions")
    form(m, product=product, percent="10", starts="2025-01-01", ends="2035-01-01")
    send(m, button(m, "Save offer"), mp + "/products/" + product + "/promotion", "PUT")
    visit(c, "/cashier/pos")
    search = c.locator("input").first
    expect(button(c, "Add")).to_be_enabled()
    for _ in range(2):
        search.fill("123456789")
        search.press("Enter")
    expect(c.get_by_text("₹94.50", exact=True)).to_be_visible(timeout=15000)
    expect(c.get_by_text("Low stock · 3 left after sale")).to_be_visible()
    button(c, "Proceed to Checkout").click()
    form(c, payment="CASH")
    result = submit(c, cp + "/sales")
    receipt = result.json()
    sale = receipt["sale"]
    assert sale["currency"] == "INR"
    assert sale["total"] == 94.5 and sale["tax"] == 4.5 and sale["discount"] == 10
    c.get_by_text("View receipt").click()
    expect(button(c, "Print receipt")).to_be_visible()
    expect(c.get_by_text("₹94.50", exact=True).first).to_be_visible()
    assert read(c, "/cashier/invoices/" + sale["id"])["sale"]["total"] == 94.5
    token = read(c, "/csrf")["token"]
    retry = c.request.post(
        BASE + "/api" + cp + "/sales",
        data=result.request.post_data_json,
        headers={"X-XSRF-TOKEN": token},
    )
    assert retry.ok and retry.json()["sale"]["id"] == sale["id"]
    row = read(c, cp + "/products")[0]
    assert row["stock"] == 3 and "cost" not in row
    day = sale["sold_at"][:10]
    report = read(m, mp + "/reports?from=" + day + "&to=" + day)
    assert report["totals"]["gross_profit"] == 10
    assert read(a, "/admin/reports?from=" + day + "&to=" + day)[0]["sales"] == 1
    assert read(m, "/notifications")
    assert read(a, "/admin/audit-logs")
    for page in (m, a):
        assert read(page, "/intelligence/" + store)[0]["stock"] == 3
    for page, path in [
        (c, "/admin/users"),
        (s, mp + "/products"),
        (m, "/admin/users"),
        (a, cp + "/products"),
        (c, "/intelligence/" + store),
    ]:
        assert page.request.get(BASE + "/api" + path).status == 403, path
    pdf = c.request.get(BASE + "/api/cashier/invoices/" + sale["id"] + "/pdf")
    assert pdf.ok and pdf.body().startswith(b"%PDF")
    csv = m.request.get(BASE + "/api" + mp + "/reports.csv?from=" + day + "&to=" + day)
    assert csv.ok and "94.50" in csv.text()
    intel = "/intelligence/" + store
    for view in (
        "forecast",
        "pricing",
        "restock",
        "seasonality",
        "performance",
        "history",
    ):
        assert isinstance(read(m, intel + "/" + view), list)

    def decide(page, suffix, expected):
        res = page.request.post(
            BASE + "/api" + intel + "/recommendations" + suffix,
            data={"reason": "Demo stock review"},
            headers={"X-XSRF-TOKEN": read(page, "/csrf")["token"]},
        )
        assert res.status == expected, (suffix, res.status)
        if expected == 200:
            return res.json()

    decide(a, "", 403)
    recommendation = decide(m, "", 200)[0]
    assert recommendation["suggested"] == 1
    suffix = "/" + recommendation["id"] + "/reject"
    decide(a, suffix, 403)
    assert decide(m, suffix, 200)["state"] == "REJECTED"
    assert read(a, intel + "/history")[0]["state"] == "REJECTED"
    print("Verified PDF, CSV, demand APIs and manager decision history")
    cashier_id = read(c, "/auth/session")["id"]
    params = {
        "userId": cashier_id,
        "productId": product,
        "supplierId": supplier,
        "orderId": order,
        "paymentId": sale["id"],
        "invoiceId": sale["id"],
    }
    folder = Path(__file__).resolve().parents[2] / "app" / "(workspace)"
    runs = 0
    for page, role in [(a, "admin"), (m, "manager"), (c, "cashier"), (s, "supplier")]:
        for file in sorted(folder.rglob("page.tsx")):
            path = file.parent.relative_to(folder).as_posix()
            if path.split("/")[0] not in [role, "profile", "notifications"] + (
                ["intelligence"] if role in ("admin", "manager") else []
            ):
                continue
            for name, value in params.items():
                path = path.replace("[" + name + "]", value)
            if path == "admin/roles":
                page.goto(BASE + "/" + path)
                page.wait_for_url(BASE + "/admin/users")
            else:
                visit(page, "/" + path)
            page.wait_for_load_state("networkidle")
            assert not any(
                t.strip()
                for t in page.locator('main [role="alert"]:visible').all_text_contents()
            ), (
                path,
                page.locator('[role="alert"]').all_text_contents(),
            )
            assert "Module View Ready" not in page.locator("body").inner_text()
            runs += 1
        print("Checked workspace", role, runs, flush=True)
    visit(a, "/admin")
    with a.expect_download() as download:
        button(a, "Export branches CSV").click()
    csv = download.value.path().read_text()
    assert store in csv and '"90"' in csv.replace("90.00", "90")
    visit(m, "/manager/analytics")
    expect(m.get_by_text("Average", exact=True)).to_be_visible()
    print(
        "PASS branch contacts, stock warning, supply history, movement and organization report"
    )
    if os.environ.get("RF_HISTORY_TEST") == "1":
        verify_history(a, m, s, c, supplier, sale)
    visit(a, "/admin/users/" + cashier_id)
    send(
        a,
        button(a, "Suspend Account"),
        "/admin/users/" + cashier_id + "/status",
        "PATCH",
    )
    assert c.request.get(BASE + "/api/auth/session").status == 401
    send(
        a,
        button(a, "Restore Account"),
        "/admin/users/" + cashier_id + "/status",
        "PATCH",
    )
    assert c.request.get(BASE + "/api/auth/session").status == 401
    login(c, "cashier@retailflow.test", "cashier")
    for page in (m, s, c, a):
        if page == a:
            visit(a, "/admin/users/" + cashier_id)
            send(
                a,
                button(a, "Deactivate account"),
                "/admin/users/" + cashier_id + "/status",
                "PATCH",
            )
            assert any(
                u["id"] == cashier_id and u["status"] == "DEACTIVATED"
                for u in read(a, "/admin/users")
            )
        send(page, page.get_by_text("Logout", exact=True).first, "/auth/sign-out")
        assert page.request.get(BASE + "/api/auth/session").status == 401
    print(
        "PASS four role workflow, financial totals, stock, retry, isolation and logout"
    )


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.getenv("BROWSER_PATH"), headless=True
        )
        try:
            run(browser)
        finally:
            browser.close()
