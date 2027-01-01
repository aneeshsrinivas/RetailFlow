--liquibase formatted sql
--changeset retailflow:005-contacts
CREATE TABLE branch_contacts (
 store_id uuid REFERENCES stores, supplier_id uuid REFERENCES accounts,
 contact_name varchar(100) NOT NULL, phone varchar(40) NOT NULL,
 PRIMARY KEY(store_id,supplier_id));
