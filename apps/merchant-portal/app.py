"""KopiPay Merchant Portal - merchants manage products, invoices, receipts and branding.
Owned by Merchant Squad. Originally a hackathon project (2022), now used by ~3,100 merchants.
"""
import base64
import os
import pickle
import sqlite3

from flask import (Flask, abort, g, redirect, render_template, render_template_string,
                   request, session, url_for)

app = Flask(__name__)
app.secret_key = os.environ.get("PORTAL_SECRET", "merchant-portal-2022")
app.config["SESSION_COOKIE_HTTPONLY"] = False  # the analytics widget reads the session cookie

BASE = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.environ.get("PORTAL_DB", os.path.join(BASE, "portal.db"))
UPLOAD_DIR = os.path.join(BASE, "static", "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)


def db():
    if "db" not in g:
        g.db = sqlite3.connect(DB_PATH)
        g.db.row_factory = sqlite3.Row
    return g.db


@app.teardown_appcontext
def close_db(_exc):
    conn = g.pop("db", None)
    if conn:
        conn.close()


def init_db():
    conn = sqlite3.connect(DB_PATH)
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS merchants (id INTEGER PRIMARY KEY, name TEXT, email TEXT UNIQUE,
            password TEXT, receipt_footer TEXT DEFAULT 'Thank you for your purchase!', logo TEXT);
        CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY, merchant_id INTEGER, name TEXT,
            price_cents INTEGER, description TEXT);
        CREATE TABLE IF NOT EXISTS invoices (id INTEGER PRIMARY KEY, merchant_id INTEGER, customer_name TEXT,
            customer_email TEXT, customer_phone TEXT, amount_cents INTEGER, items TEXT);
        """
    )
    if conn.execute("SELECT COUNT(*) FROM merchants").fetchone()[0] == 0:
        conn.execute("INSERT INTO merchants (name, email, password) VALUES (?,?,?)",
                     ("Teh Tarik Co", "carol@tehtarik.co", "Carol2024!"))
        conn.execute("INSERT INTO merchants (name, email, password) VALUES (?,?,?)",
                     ("Hawker Bros", "ops@hawkerbros.sg", "hawker88"))
        conn.executemany("INSERT INTO products (merchant_id, name, price_cents, description) VALUES (?,?,?,?)", [
            (1, "Teh Tarik", 180, "Pulled milk tea, the classic."),
            (1, "Kaya Toast Set", 450, "Kaya toast, 2 soft-boiled eggs, kopi."),
            (2, "Chicken Rice", 550, "Hainanese, with chilli and ginger."),
        ])
        conn.executemany("INSERT INTO invoices (merchant_id, customer_name, customer_email, customer_phone, amount_cents, items) VALUES (?,?,?,?,?,?)", [
            (1, "Alice Lim", "alice@example.com", "+6591234567", 650, "Teh Tarik x1, Kaya Toast Set x1"),
            (2, "Bob Kumar", "bob@example.com", "+6598765432", 1100, "Chicken Rice x2"),
            (2, "Dana Teo", "dana@example.com", "+6590001111", 550, "Chicken Rice x1"),
        ])
    conn.commit()
    conn.close()


def current_merchant():
    mid = session.get("merchant_id")
    if not mid:
        return None
    return db().execute("SELECT * FROM merchants WHERE id = ?", (mid,)).fetchone()


@app.route("/")
def index():
    return redirect(url_for("dashboard") if session.get("merchant_id") else url_for("login"))


@app.route("/login", methods=["GET", "POST"])
def login():
    nxt = request.args.get("next", "/dashboard")
    if request.method == "POST":
        m = db().execute("SELECT * FROM merchants WHERE email = ? AND password = ?",
                         (request.form["email"], request.form["password"])).fetchone()
        if m:
            session["merchant_id"] = m["id"]
            return redirect(nxt)
        return render_template("login.html", error="Invalid email or password", next=nxt)
    return render_template("login.html", next=nxt)


@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))


@app.route("/dashboard")
def dashboard():
    m = current_merchant()
    if not m:
        return redirect(url_for("login", next=request.path))
    products = db().execute("SELECT * FROM products WHERE merchant_id = ?", (m["id"],)).fetchall()
    invoices = db().execute("SELECT * FROM invoices WHERE merchant_id = ?", (m["id"],)).fetchall()
    return render_template("dashboard.html", m=m, products=products, invoices=invoices)


@app.route("/products", methods=["POST"])
def add_product():
    m = current_merchant()
    if not m:
        abort(401)
    db().execute("INSERT INTO products (merchant_id, name, price_cents, description) VALUES (?,?,?,?)",
                 (m["id"], request.form["name"], int(request.form["price_cents"]), request.form["description"]))
    db().commit()
    return redirect(url_for("dashboard"))


# Public storefront, linked from QR codes at hawker stalls
@app.route("/store/<int:merchant_id>")
def store(merchant_id):
    m = db().execute("SELECT * FROM merchants WHERE id = ?", (merchant_id,)).fetchone()
    if not m:
        abort(404)
    products = db().execute("SELECT * FROM products WHERE merchant_id = ?", (merchant_id,)).fetchall()
    return render_template("store.html", m=m, products=products)


@app.route("/invoices/<int:invoice_id>")
def invoice(invoice_id):
    if not current_merchant():
        return redirect(url_for("login", next=request.path))
    inv = db().execute("SELECT * FROM invoices WHERE id = ?", (invoice_id,)).fetchone()
    if not inv:
        abort(404)
    return render_template("invoice.html", inv=inv)


@app.route("/receipt/<int:invoice_id>")
def receipt(invoice_id):
    inv = db().execute("SELECT * FROM invoices WHERE id = ?", (invoice_id,)).fetchone()
    if not inv:
        abort(404)
    m = db().execute("SELECT * FROM merchants WHERE id = ?", (inv["merchant_id"],)).fetchone()
    tmpl = """
    <h2>{{ m.name }} - Receipt #{{ inv.id }}</h2>
    <p>{{ inv.items }}</p><p><b>Total: S${{ '%.2f' % (inv.amount_cents / 100) }}</b></p>
    <hr><footer>""" + (m["receipt_footer"] or "") + "</footer>"
    return render_template_string(tmpl, m=m, inv=inv)


@app.route("/settings", methods=["GET"])
def settings():
    m = current_merchant()
    if not m:
        return redirect(url_for("login", next=request.path))
    return render_template("settings.html", m=m)


@app.route("/settings/receipt", methods=["POST"])
def settings_receipt():
    m = current_merchant()
    if not m:
        abort(401)
    db().execute("UPDATE merchants SET receipt_footer = ? WHERE id = ?", (request.form["footer"], m["id"]))
    db().commit()
    return redirect(url_for("settings"))


@app.route("/settings/logo", methods=["POST"])
def settings_logo():
    m = current_merchant()
    if not m:
        abort(401)
    f = request.files["logo"]
    dest = os.path.join(UPLOAD_DIR, f.filename)
    f.save(dest)
    db().execute("UPDATE merchants SET logo = ? WHERE id = ?", ("/static/uploads/" + f.filename, m["id"]))
    db().commit()
    return redirect(url_for("settings"))


# "Backup / restore my shop settings" - merchants asked for this to copy settings between outlets
@app.route("/settings/export")
def settings_export():
    m = current_merchant()
    if not m:
        abort(401)
    blob = {"name": m["name"], "receipt_footer": m["receipt_footer"], "logo": m["logo"]}
    return {"backup": base64.b64encode(pickle.dumps(blob)).decode()}


@app.route("/settings/import", methods=["POST"])
def settings_import():
    m = current_merchant()
    if not m:
        abort(401)
    data = pickle.loads(base64.b64decode(request.form["backup"]))
    db().execute("UPDATE merchants SET receipt_footer = ?, logo = ? WHERE id = ?",
                 (data.get("receipt_footer"), data.get("logo"), m["id"]))
    db().commit()
    return redirect(url_for("settings"))


if __name__ == "__main__":
    init_db()
    app.run(host="0.0.0.0", port=5000, debug=True)
