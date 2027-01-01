"""Local demonstration only. Use exclusively with a private Mailpit inbox."""

import os, time, re, json
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen
from playwright.sync_api import sync_playwright

BASE = "http://localhost:3000"
MAIL = "http://localhost:8026"
ROOT = Path(os.environ["LOCALAPPDATA"]) / "RetailFlow" / "ChromeProfiles"
history_demo = os.getenv("RF_DEMO_HISTORY") == "1"
if history_demo:
    ROOT = ROOT / "History"
roles = ["admin", "manager", "cashier", "supplier"]


def mail(path):
    with urlopen(MAIL + "/api/v1/" + path, timeout=5) as r:
        return json.load(r)


def messages():
    return mail("messages?limit=100")["messages"]


def receive(email, action, pattern):
    old = {m["ID"] for m in messages()}
    action()
    for _ in range(60):
        for m in messages():
            if m["ID"] in old or email not in [x["Address"] for x in m["To"]]:
                continue
            match = re.search(pattern, mail("message/" + m["ID"])["Text"])
            if match:
                return match[1]
        time.sleep(0.5)
    raise RuntimeError(
        "No new mail for " + email + ". Check local SMTP and account status."
    )


def api(ctx, path, body=None, method="POST"):
    url = BASE + "/api/" + path
    if body is None:
        r = ctx.request.get(url)
        if path == "auth/session" and r.status == 401:
            return None
    else:
        token = api(ctx, "csrf")["token"]
        r = ctx.request.fetch(
            url, method=method, data=body, headers={"X-XSRF-TOKEN": token}
        )
    if not r.ok:
        raise RuntimeError(f"{path} returned HTTP {r.status}")
    return r.json() if r.body() else None


def start(pw, test=False):
    contexts = []
    pages = {}
    for role in roles:
        folder = ROOT / role
        options = dict(channel="chrome", headless=False)
        if test:
            options = dict(executable_path="/tmp/chromium", headless=True)
        ctx = pw.chromium.launch_persistent_context(str(folder), **options)
        contexts.append(ctx)
        ctx.set_default_timeout(90000)
        page = ctx.pages[0] if ctx.pages else ctx.new_page()
        pages[role] = page
        email = role + "@retailflow.test"
        current = api(ctx, "auth/session")
        if current and (current["email"] != email or current["role"] != role.upper()):
            raise RuntimeError(
                "Wrong account in dedicated " + role + " profile. Sign out there first."
            )
        if role != "admin":

            def account():
                return next(
                    (
                        u
                        for u in api(admin, "admin/users")
                        if u["email_address"] == email
                    ),
                    None,
                )

            user = account()
            if user and (
                user["role"] != role.upper()
                or user["status"] not in ("ACTIVE", "INVITED", "PENDING_APPROVAL")
            ):
                raise RuntimeError("Account requires administrator review: " + email)
            if not user or user["status"] == "INVITED":

                def invite():
                    if user:
                        api(admin, "admin/invitations/" + user["id"] + "/resend", {})
                    elif role == "supplier":
                        api(
                            ctx,
                            "onboarding/apply",
                            dict(
                                organization="retailflow",
                                email=email,
                                fullName="RetailFlow Supplier",
                                business="RetailFlow Wholesale Supplies",
                                address="Sample Road, Bengaluru, Karnataka 560001",
                                phone="9876543210",
                                categories="Grocery, Dairy, Beverages",
                            ),
                        )
                    else:
                        api(
                            admin,
                            "admin/invitations",
                            dict(
                                email=email,
                                fullName=role.title(),
                                role=role.upper(),
                                storeId=store,
                            ),
                        )

                token = receive(email, invite, r"#token=([a-zA-Z0-9_-]{43})")
                api(ctx, "onboarding/accept", {"token": token})
                user = account()
            if role == "supplier" and user and user["status"] == "PENDING_APPROVAL":
                api(
                    admin,
                    "admin/users/" + user["id"] + "/status",
                    {"status": "ACTIVE"},
                    "PATCH",
                )
                user = account()
            if not user or user["status"] != "ACTIVE":
                raise RuntimeError("Review account in User Management: " + email)
        if not current:
            code = receive(
                email,
                lambda: api(ctx, "auth/code", dict(email=email)),
                r"code is: (\d{6})",
            )
            api(ctx, "auth/verify", dict(email=email, code=code))
        session = api(ctx, "auth/session")
        if not session or session["role"] != role.upper() or session["email"] != email:
            raise RuntimeError("Unexpected session: " + role)
        if role == "admin":
            admin = ctx
            stores = api(admin, "admin/stores")
            if not stores:
                store = api(
                    admin,
                    "admin/stores",
                    dict(code="BLR-01", name="RetailFlow Central Store", active=True),
                )["id"]
            else:
                active = [s for s in stores if s["active"]]
                if not active:
                    raise RuntimeError("Activate a local branch first.")
                users = api(admin, "admin/users")
                assigned = [
                    u["stores"].split(",")
                    for u in users
                    if u["email_address"]
                    in ("manager@retailflow.test", "cashier@retailflow.test")
                    and u["stores"]
                ]
                store = next(
                    (
                        s["id"]
                        for s in active
                        if all(s["id"] in ids for ids in assigned)
                    ),
                    None,
                )
                if not store:
                    raise RuntimeError(
                        "Manager and cashier need a shared active store."
                    )
        if role in ("manager", "cashier") and store not in session["assignedStoreIds"]:
            raise RuntimeError("Check store assignment for " + email)
        inbox = ctx.new_page()
        query = "to:" + email
        inbox.goto(MAIL + "/search?q=" + quote(query, safe=""))
        inbox.wait_for_function(
            "q=>document.querySelector('input[placeholder=\"Search mailbox\"]')?.value===q",
            arg=query,
        )
        page.goto(BASE + "/" + role)
        page.wait_for_selector("h1")
        page.bring_to_front()
        print("Ready:", role, flush=True)
    if history_demo:
        from history_demo import populate

        branch = populate()
        if not any(r["id"] == branch for r in api(admin, "intelligence/stores")):
            raise RuntimeError(
                "The active backend is not connected to the demo database."
            )
    for role, page in pages.items():
        page.reload()
        page.wait_for_selector("h1")
        if (
            page.url != BASE + "/" + role
            or api(page.context, "auth/session")["role"] != role.upper()
        ):
            raise RuntimeError("Session mismatch: " + role)
    if history_demo:
        for role in ("manager", "admin"):
            pages[role].goto(BASE + "/intelligence/forecasting")
            pages[role].get_by_text("Compare models").wait_for()
    return contexts


if __name__ == "__main__":
    with sync_playwright() as pw:
        windows = start(pw)
        input(
            "Four workspaces ready. Keep this window open. Press Enter to close demo browsers."
        )
        for ctx in windows:
            ctx.close()
