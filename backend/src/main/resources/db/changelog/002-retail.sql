--liquibase formatted sql
--changeset retailflow:002-retail
INSERT INTO organizations(id,name,slug) VALUES ('00000000-0000-4000-8000-000000000001','RetailFlow','retailflow') ON CONFLICT(slug) DO NOTHING;
UPDATE accounts SET organization_id=(SELECT id FROM organizations WHERE slug='retailflow') WHERE organization_id IS NULL AND role='ADMIN';
CREATE TABLE invitations(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), account_id uuid NOT NULL REFERENCES accounts,
 token_digest text NOT NULL UNIQUE, state text NOT NULL DEFAULT 'PENDING',
 expires_at timestamptz NOT NULL DEFAULT now()+interval '48 hours');
CREATE TABLE supplier_applications(
 account_id uuid PRIMARY KEY REFERENCES accounts, business text NOT NULL, phone text NOT NULL,
 address text NOT NULL, categories text NOT NULL, tax_id text, reason text, submitted_at timestamptz DEFAULT now());
CREATE TABLE audit_events(
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, org uuid NOT NULL REFERENCES organizations,
 actor uuid REFERENCES accounts, event text NOT NULL, target text NOT NULL, at_time timestamptz NOT NULL DEFAULT now());
CREATE TABLE alerts(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), recipient uuid NOT NULL REFERENCES accounts,
 message text NOT NULL, created_at timestamptz DEFAULT now(), read_at timestamptz);
CREATE TABLE tax_rules(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),org uuid NOT NULL REFERENCES organizations,
 name text NOT NULL, rate numeric(6,3) NOT NULL CHECK(rate BETWEEN 0 AND 100), UNIQUE(org,name));
CREATE TABLE products(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), store_id uuid NOT NULL REFERENCES stores,
 sku text NOT NULL, barcode text NOT NULL, name text NOT NULL, category text NOT NULL,
 price numeric(14,2) NOT NULL CHECK(price>=0), cost numeric(14,2) NOT NULL CHECK(cost>=0),
 tax_id uuid NOT NULL REFERENCES tax_rules, stock integer NOT NULL DEFAULT 0 CHECK(stock>=0),
 reorder_level integer NOT NULL CHECK(reorder_level>=0), active boolean DEFAULT true NOT NULL,
 UNIQUE(store_id,sku), UNIQUE(store_id,barcode));
CREATE TABLE movements(
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, product_id uuid NOT NULL REFERENCES products,
 actor uuid NOT NULL REFERENCES accounts, delta integer NOT NULL, balance integer NOT NULL CHECK(balance>=0),
 reason text NOT NULL, at_time timestamptz NOT NULL DEFAULT now());
CREATE TABLE promotions(
 product_id uuid PRIMARY KEY REFERENCES products, percent numeric(5,2) NOT NULL CHECK(percent BETWEEN 0 AND 100),
 starts date NOT NULL, ends date NOT NULL CHECK(ends>=starts));
CREATE TABLE sales(
 id uuid PRIMARY KEY, store_id uuid NOT NULL REFERENCES stores, cashier uuid NOT NULL REFERENCES accounts,
 payment text NOT NULL CHECK(payment IN ('CASH','UPI','CARD')),reference text,
 subtotal numeric(16,2) NOT NULL, discount numeric(16,2) NOT NULL, tax numeric(16,2) NOT NULL,
 total numeric(16,2) NOT NULL, sold_at timestamptz NOT NULL DEFAULT now());
CREATE UNIQUE INDEX sale_reference ON sales(store_id,payment,reference) WHERE reference IS NOT NULL;
CREATE INDEX sales_by_store ON sales(store_id,sold_at);
CREATE TABLE sale_items(
 sale_id uuid REFERENCES sales, product_id uuid REFERENCES products, name text NOT NULL,
 quantity integer NOT NULL CHECK(quantity>0), price numeric(14,2) NOT NULL, cost numeric(14,2) NOT NULL,
 discount numeric(16,2) NOT NULL,tax numeric(16,2) NOT NULL, PRIMARY KEY(sale_id,product_id));
CREATE TABLE purchase_orders(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),store_id uuid NOT NULL REFERENCES stores,
 supplier uuid NOT NULL REFERENCES accounts, state text NOT NULL DEFAULT 'SENT',
 note text, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE purchase_items(
 order_id uuid REFERENCES purchase_orders,product_id uuid REFERENCES products,quantity integer NOT NULL CHECK(quantity>0),
 price numeric(14,2) NOT NULL CHECK(price>=0),received integer NOT NULL DEFAULT 0 CHECK(received BETWEEN 0 AND quantity),
 PRIMARY KEY(order_id,product_id));
CREATE TABLE expenses(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),store_id uuid NOT NULL REFERENCES stores,
 amount numeric(14,2) NOT NULL CHECK(amount>0), details text NOT NULL, incurred date NOT NULL);
ALTER TABLE organizations ADD COLUMN settings jsonb NOT NULL DEFAULT '{}';
CREATE TABLE goods_receipts(id uuid PRIMARY KEY,order_id uuid NOT NULL,product_id uuid NOT NULL,
 accepted integer NOT NULL CHECK(accepted>0),damaged integer NOT NULL DEFAULT 0 CHECK(damaged>=0),note text,received_at timestamptz DEFAULT now(),
 FOREIGN KEY(order_id,product_id) REFERENCES purchase_items(order_id,product_id));
CREATE TABLE offerings(supplier uuid REFERENCES accounts,sku text NOT NULL,name text NOT NULL,
 price numeric(14,2) NOT NULL CHECK(price>=0),available boolean NOT NULL,PRIMARY KEY(supplier,sku));
CREATE TABLE registers(store_id uuid REFERENCES stores,code text NOT NULL,active boolean NOT NULL,PRIMARY KEY(store_id,code));
