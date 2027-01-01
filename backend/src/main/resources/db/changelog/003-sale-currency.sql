--liquibase formatted sql
--changeset retailflow:003-sale-currency
-- Historical sales had no saved currency. Leave these unknown.
ALTER TABLE sales ADD COLUMN currency varchar(3) CHECK (currency ~ '^[A-Z]{3}$');
