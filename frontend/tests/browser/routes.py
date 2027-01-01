"""Browser regression with intercepted API responses. Requires Python Playwright and a local Next production server on port 3000."""

from playwright.sync_api import sync_playwright
import json, re, pathlib, os, subprocess
from pathlib import Path

os.chdir(Path(__file__).resolve().parents[2])
perms = json.loads(
    subprocess.check_output(
        [
            os.getenv("BUN", "bun"),
            "-e",
            'import {ROLE_PERMISSIONS} from "./config/permissions"; console.log(JSON.stringify(ROLE_PERMISSIONS))',
        ]
    )
)
base = "http://127.0.0.1:3000"
errors = []


def api(route):
    url = route.request.url.split("/api/")[-1].split("?")[0]
    data = []
    if url == "auth/session":
        data = dict(
            id="u",
            email="staff@example.test",
            role=role,
            status="ACTIVE",
            fullName="Store User",
            assignedStoreIds=["s"],
            activeStoreId="s",
            permissions=perms[role],
            organizationId="org",
            expiresAt="2030-01-01T00:00:00Z",
        )
    if url == "csrf":
        data = {"token": "test"}
    if url == "admin/stores":
        data = [dict(name="Main", id="s", active=True, terminals=1)]
    if url == "admin/users":
        data = [
            dict(
                id="u",
                email_address="staff@example.test",
                full_name="Store User",
                role="MANAGER",
                status="ACTIVE",
                stores="s",
            )
        ]
    if url == "admin/settings":
        data = dict(
            name="Demo", currency="INR", timezone="Asia/Kolkata", ai_enabled=True
        )
    if url == "supplier/profile":
        data = dict(phone="123", business="Dairy", address="Local", categories="Food")
    if url in ["manager/s/products", "cashier/s/products"]:
        data = [
            dict(
                id="p",
                name="Milk",
                price=50,
                cost=40,
                category="Dairy",
                sku="M1",
                barcode="123",
                stock=5,
                rate=5,
                low_stock=False,
                discount_percent=0,
            )
        ]
    if url.endswith("/orders"):
        data = [
            dict(
                id="o",
                supplier="v",
                product_id="p",
                name="Milk",
                state="DISPATCHED",
                quantity=5,
                received=0,
                price=40,
            )
        ]
    if url == "manager/s/reports":
        data = dict(daily=[], products=[], totals={"revenue": 0})
    if url == "cashier/s/sales":
        if route.request.method == "POST":
            order = route.request.post_data_json
            if (
                order["items"] != [{"productId": "p", "quantity": 1}]
                or not order["saleId"]
                or order["payment"] != "CASH"
                or route.request.headers.get("x-xsrf-token") != "test"
            ):
                errors.append("checkout request")
        data = dict(transactions=[], summary=[])
    if url.startswith("cashier/invoices/"):
        data = dict(
            sale=dict(id="i", payment="CASH", total=52.50),
            items=[dict(name="Milk", quantity=1, price=50, total=52.50)],
        )
    route.fulfill(json=data)


with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=os.getenv("BROWSER_PATH"), headless=True
    )
    role = "ADMIN"
    auth = browser.new_page()
    auth.set_default_timeout(8000)
    auth.route("https://**/*", lambda route: route.abort())
    auth.route("**/api/**", api)
    for path in [
        "register/supplier",
        "pending-approval",
        "session-expired",
        "access-restricted",
        "invitations/accept",
        "login",
    ]:
        auth.goto(base + "/" + path, wait_until="domcontentloaded")
        auth.wait_for_selector("h1")
        print("AUTH", path)
    auth.fill("input[type=email]", "admin@example.test")
    auth.click("button[type=submit]")
    auth.wait_for_url("**/verify-otp*")
    auth.fill("#otp", "654321")
    auth.click("button[type=submit]")
    auth.wait_for_url("**/admin")
    print("AUTH OTP")
    auth.close()
    for role in ["CASHIER", "ADMIN", "MANAGER", "SUPPLIER"]:
        page = browser.new_page()
        page.set_default_timeout(6000)
        page.route("https://**/*", lambda route: route.abort())
        page.route("**/api/**", api)
        page.on("pageerror", lambda exc: errors.append(str(exc)[:140]))
        for file in sorted(pathlib.Path("app/(workspace)").rglob("page.tsx")):
            path = "/".join(file.parts[2:-1])
            if path.split("/")[0] not in [role.lower(), "notifications", "profile"] + (
                ["intelligence"] if role in ("ADMIN", "MANAGER") else []
            ):
                continue
            for k, v in dict(
                userId="u",
                productId="p",
                orderId="o",
                supplierId="v",
                invoiceId="i",
                paymentId="i",
            ).items():
                path = path.replace("[" + k + "]", v)
            try:
                page.goto(base + "/" + path, wait_until="domcontentloaded")
                page.wait_for_selector("h1")
                page.wait_for_timeout(180)
                body = page.locator("body").inner_text()
                assert page.url.endswith("/admin/users" if path == "admin/roles" else "/" + path) and not any(
                    t in body
                    for t in [
                        "Module View Ready",
                        "All Screens",
                        "Something went wrong",
                        "Access Restricted",
                    ]
                )
                print("PASS", role, path, flush=True)
                if path == "cashier/pos":
                    page.get_by_role("button", name="Add", exact=True).first.click()
                    page.get_by_text("Proceed to Checkout").click()
                    page.locator("select").first.select_option("CASH")
                    page.get_by_text("Record payment", exact=False).click()
                    page.get_by_text("View receipt").click()
                    page.get_by_text("Print receipt").wait_for()
                    print("CHECKOUT OK", flush=True)
            except Exception as e:
                errors.append((path, str(e)[:100], page.url))
        page.goto(base + ("/cashier" if role == "ADMIN" else "/admin"))
        try:
            page.wait_for_url("**/access-restricted")
        except:
            errors.append((role, "isolation", page.url))
        page.close()
    browser.close()
print(errors)
assert not errors
