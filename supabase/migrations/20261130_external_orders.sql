create table if not exists public.external_carts (
  id bigserial primary key,
  customer_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'open' check (status in ('open', 'checked_out')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists external_carts_one_open_per_customer
  on public.external_carts (customer_id) where status = 'open';

create table if not exists public.external_cart_items (
  cart_id bigint not null references public.external_carts (id) on delete cascade,
  product_id bigint not null references public.products (id),
  quantity integer not null check (quantity > 0 and quantity <= 100),
  updated_at timestamptz not null default now(),
  primary key (cart_id, product_id)
);

create table if not exists public.external_order_requests (
  customer_id uuid not null references public.profiles (id) on delete cascade,
  idempotency_key uuid not null,
  order_response jsonb,
  created_at timestamptz not null default now(),
  primary key (customer_id, idempotency_key)
);

alter table public.external_carts enable row level security;
alter table public.external_cart_items enable row level security;
alter table public.external_order_requests enable row level security;

create or replace function public.add_external_cart_item(
  p_customer_id uuid,
  p_product_id bigint,
  p_quantity integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
  v_cart_id bigint;
  v_quantity integer;
  v_product record;
begin
  if p_quantity is null or p_quantity < 1 or p_quantity > 100 then
    raise exception 'Invalid quantity.';
  end if;
  select role into v_role from public.profiles
  where id = p_customer_id and status = 'active';
  if v_role is null or v_role not in ('customer', 'restaurant') then
    raise exception 'An active customer account is required.';
  end if;

  select id, price, stock_quantity, minimum_order_quantity, status
  into v_product
  from public.products
  where id = p_product_id
  for update;
  if not found or v_product.status <> 'active' then
    raise exception 'Product is unavailable.';
  end if;
  insert into public.external_carts (customer_id, status)
  values (p_customer_id, 'open')
  on conflict (customer_id) where status = 'open'
  do update set updated_at = now()
  returning id into v_cart_id;

  select quantity into v_quantity from public.external_cart_items
  where cart_id = v_cart_id and product_id = p_product_id
  for update;
  v_quantity := coalesce(v_quantity, 0) + p_quantity;
  if v_quantity > 100 then raise exception 'Maximum quantity per product is 100.'; end if;
  if v_quantity < coalesce(v_product.minimum_order_quantity, 1) then
    raise exception 'Minimum order quantity is not met.';
  end if;
  if v_quantity > v_product.stock_quantity then
    raise exception 'Insufficient stock.';
  end if;

  insert into public.external_cart_items (cart_id, product_id, quantity, updated_at)
  values (v_cart_id, p_product_id, v_quantity, now())
  on conflict (cart_id, product_id)
  do update set quantity = excluded.quantity, updated_at = now();
  return jsonb_build_object('cart_id', v_cart_id, 'product_id', p_product_id, 'quantity', v_quantity);
end;
$$;

create or replace function public.place_external_order(
  p_customer_id uuid,
  p_delivery_address text,
  p_idempotency_key uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_customer_role text;
  v_rows integer;
  v_order_response jsonb;
  v_cart_id bigint;
  v_items jsonb;
  v_farm record;
  v_item record;
  v_product record;
  v_order_id bigint;
  v_subtotal numeric(10,2);
  v_delivery_fee numeric(10,2);
begin
  if p_delivery_address is null or length(trim(p_delivery_address)) < 8 then
    raise exception 'A valid delivery address is required.';
  end if;

  insert into public.external_order_requests (customer_id, idempotency_key)
  values (p_customer_id, p_idempotency_key)
  on conflict (customer_id, idempotency_key) do nothing;
  get diagnostics v_rows = row_count;
  if v_rows = 0 then
    select order_response into v_order_response from public.external_order_requests
    where customer_id = p_customer_id and idempotency_key = p_idempotency_key;
    if v_order_response is not null then return v_order_response; end if;
    raise exception 'This order request is already being processed.';
  end if;

  select role into v_customer_role from public.profiles
  where id = p_customer_id and status = 'active';
  if v_customer_role is null or v_customer_role not in ('customer', 'restaurant') then
    raise exception 'An active customer account is required.';
  end if;

  select id into v_cart_id from public.external_carts
  where customer_id = p_customer_id and status = 'open'
  for update;
  if v_cart_id is null then raise exception 'The Farm2U basket is empty.'; end if;

  select jsonb_agg(jsonb_build_object('product_id', product_id, 'quantity', quantity) order by product_id)
  into v_items from public.external_cart_items where cart_id = v_cart_id;
  if v_items is null or jsonb_array_length(v_items) = 0 then raise exception 'The Farm2U basket is empty.'; end if;

  perform product.id
  from public.products as product
  where product.id in (
    select item.product_id from jsonb_to_recordset(v_items) as item(product_id bigint, quantity integer)
  )
  order by product.id
  for update;

  for v_item in
    select item.product_id, item.quantity
    from jsonb_to_recordset(v_items) as item(product_id bigint, quantity integer)
    order by item.product_id
  loop
    select stock_quantity, minimum_order_quantity, status into v_product
    from public.products where id = v_item.product_id;
    if not found or v_product.status <> 'active' then raise exception 'Product is unavailable.'; end if;
    if v_item.quantity < coalesce(v_product.minimum_order_quantity, 1) then raise exception 'Minimum order quantity is not met.'; end if;
    if v_item.quantity > v_product.stock_quantity then raise exception 'Insufficient stock.'; end if;
  end loop;

  v_order_response := jsonb_build_object('status', 'placed', 'orders', '[]'::jsonb);
  for v_farm in
    select product.farmer_id, sum(product.price * item.quantity)::numeric(10,2) as subtotal
    from jsonb_to_recordset(v_items) as item(product_id bigint, quantity integer)
    join public.products as product on product.id = item.product_id
    group by product.farmer_id order by product.farmer_id
  loop
    v_subtotal := v_farm.subtotal;
    v_delivery_fee := case when v_subtotal >= 499 then 0 else 40 end;
    insert into public.orders (
      customer_id, farmer_id, status, payment_status, order_type,
      total_amount, discount_amount, delivery_fee, final_amount, delivery_address
    ) values (
      p_customer_id, v_farm.farmer_id, 'pending', 'pending', 'retail',
      v_subtotal, 0, v_delivery_fee, v_subtotal + v_delivery_fee, trim(p_delivery_address)
    ) returning id into v_order_id;

    for v_item in
      select product.id as product_id, item.quantity, product.price
      from jsonb_to_recordset(v_items) as item(product_id bigint, quantity integer)
      join public.products as product on product.id = item.product_id
      where product.farmer_id = v_farm.farmer_id order by product.id
    loop
      insert into public.order_items (order_id, product_id, quantity, unit_price, item_total)
      values (v_order_id, v_item.product_id, v_item.quantity, v_item.price, v_item.price * v_item.quantity);
      update public.products set stock_quantity = stock_quantity - v_item.quantity, updated_at = now()
      where id = v_item.product_id;
    end loop;

    v_order_response := jsonb_set(v_order_response, '{orders}',
      (v_order_response->'orders') || jsonb_build_array(jsonb_build_object(
        'id', v_order_id, 'farmer_id', v_farm.farmer_id, 'status', 'pending',
        'payment_status', 'pending', 'subtotal', v_subtotal,
        'delivery_fee', v_delivery_fee, 'total', v_subtotal + v_delivery_fee
      ))
    );
  end loop;

  update public.external_carts set status = 'checked_out', updated_at = now() where id = v_cart_id;
  update public.external_order_requests set order_response = v_order_response
  where customer_id = p_customer_id and idempotency_key = p_idempotency_key;
  return v_order_response;
end;
$$;

revoke all on function public.add_external_cart_item(uuid, bigint, integer) from public, anon, authenticated;
revoke all on function public.place_external_order(uuid, text, uuid) from public, anon, authenticated;
grant execute on function public.add_external_cart_item(uuid, bigint, integer) to service_role;
grant execute on function public.place_external_order(uuid, text, uuid) to service_role;

