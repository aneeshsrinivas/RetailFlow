--liquibase formatted sql
--changeset retailflow:004-intelligence
CREATE TABLE demand_history (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 store_id uuid NOT NULL REFERENCES stores, product_id uuid NOT NULL REFERENCES products,
 as_of date NOT NULL DEFAULT current_date, model text NOT NULL, units bigint,
 suggested bigint NOT NULL, advice text NOT NULL, price numeric(14,2) NOT NULL,
 kind text CHECK(kind IN ('PRICE','RESTOCK')),
 state text NOT NULL CHECK(state IN ('OBSERVED','PENDING','APPROVED','REJECTED','APPLIED')),
 decided_by uuid REFERENCES accounts, reason text, order_id uuid REFERENCES purchase_orders,
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(store_id,as_of,product_id)
);
