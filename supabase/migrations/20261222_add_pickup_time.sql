-- Bamboo daytime orders: store the customer's requested pickup time.
-- Safe to run on an existing project; does not modify or delete existing orders.
alter table public.orders
  add column if not exists pickup_time text;
