-- Explicit opt-in, disposable databases only. Never loaded by Liquibase.
DO $$
DECLARE branch uuid := gen_random_uuid(); org uuid; tax uuid; cashier uuid; manager uuid;
BEGIN
 IF current_setting('retailflow.synthetic',true) IS DISTINCT FROM 'disposable' THEN
  RAISE EXCEPTION 'Requires an explicitly disposable database';
 END IF;
 SELECT id INTO STRICT org FROM organizations WHERE slug='retailflow';
 SELECT id INTO STRICT cashier FROM accounts WHERE organization_id=org AND role='CASHIER' AND status='ACTIVE' AND email_address IN ('CASHIER','cashier@retailflow.test');
 SELECT id INTO STRICT manager FROM accounts WHERE organization_id=org AND role='MANAGER' AND status='ACTIVE' AND email_address IN ('MANAGER','manager@retailflow.test');
 INSERT INTO stores(id,organization_id,code,name) VALUES(branch,org,'SIM-365','Synthetic • 365 days');
 INSERT INTO store_assignments(id,account_id,store_id) VALUES(gen_random_uuid(),manager,branch),(gen_random_uuid(),cashier,branch);
 INSERT INTO tax_rules(org,name,rate) VALUES(org,'Synthetic zero rate',0) RETURNING id INTO tax;
 INSERT INTO products(store_id,sku,barcode,name,category,price,cost,tax_id,stock,reorder_level)
 SELECT branch,'SIM-'||n,'9900000000'||n,'Demo item '||n,
 (ARRAY['Dairy','Bakery','Grains','Snacks','Produce','Drinks','Pantry','Home'])[1+n%8],
 40+2*n,25+n,tax,CASE WHEN n%2=0 THEN 500 ELSE 2 END,10 FROM generate_series(1,30) n;
 WITH samples AS MATERIALIZED (
 SELECT gen_random_uuid() AS sid,p.*,current_date-d AS day,
  1+d%3+CASE WHEN extract(isodow FROM current_date-d)>=6 THEN 4 ELSE 0 END+
  CASE WHEN extract(month FROM current_date-d) IN (10,11,12) THEN 2 ELSE 0 END+
  CASE WHEN d%30<3 THEN 3 ELSE 0 END+CASE WHEN d BETWEEN 8 AND 28 AND sku='SIM-2' THEN 6 ELSE 0 END AS qty,
  CASE WHEN d%30<3 THEN 0.10 ELSE 0 END AS promo
 FROM products p CROSS JOIN generate_series(1,365) d WHERE p.store_id=branch
 ), bills AS (
 INSERT INTO sales(id,store_id,cashier,payment,subtotal,discount,tax,total,sold_at,currency)
 SELECT sid,branch,cashier,'CASH',price*qty,price*qty*promo,0,price*qty*(1-promo),day+time '12:00','INR' FROM samples
 RETURNING id
 )
 INSERT INTO sale_items(sale_id,product_id,name,quantity,price,cost,discount,tax)
 SELECT sid,s.id,s.name,qty,s.price,s.cost,s.price*qty*promo,0 FROM samples s JOIN bills b ON b.id=s.sid;
END $$;
