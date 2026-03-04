
-- Timestamp trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- ==================== CUSTOMERS ====================
CREATE TABLE public.customers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('magánszemély', 'cég')),
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Érdeklődő',
  last_contact DATE DEFAULT CURRENT_DATE,
  deals INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read customers" ON public.customers FOR SELECT USING (true);
CREATE POLICY "Public insert customers" ON public.customers FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update customers" ON public.customers FOR UPDATE USING (true);
CREATE POLICY "Public delete customers" ON public.customers FOR DELETE USING (true);

CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON public.customers
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ==================== QUOTES ====================
CREATE TABLE public.quotes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  quote_number TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  vehicle TEXT NOT NULL,
  total_amount BIGINT NOT NULL DEFAULT 0,
  margin_percent NUMERIC(5,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Tervezet' CHECK (status IN ('Tervezet','Elküldve','Tárgyalás','Elfogadva','Elutasítva')),
  version INTEGER NOT NULL DEFAULT 1,
  quote_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read quotes" ON public.quotes FOR SELECT USING (true);
CREATE POLICY "Public insert quotes" ON public.quotes FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update quotes" ON public.quotes FOR UPDATE USING (true);
CREATE POLICY "Public delete quotes" ON public.quotes FOR DELETE USING (true);

CREATE TRIGGER update_quotes_updated_at BEFORE UPDATE ON public.quotes
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ==================== CONTRACTS ====================
CREATE TABLE public.contracts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  contract_number TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  vehicle TEXT NOT NULL,
  amount BIGINT NOT NULL DEFAULT 0,
  advance BIGINT NOT NULL DEFAULT 0,
  advance_status TEXT NOT NULL DEFAULT 'Várakozik' CHECK (advance_status IN ('Beérkezett','Várakozik','Késedelmes')),
  status TEXT NOT NULL DEFAULT 'Aktív' CHECK (status IN ('Aktív','Teljesítve')),
  contract_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.contracts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read contracts" ON public.contracts FOR SELECT USING (true);
CREATE POLICY "Public insert contracts" ON public.contracts FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update contracts" ON public.contracts FOR UPDATE USING (true);
CREATE POLICY "Public delete contracts" ON public.contracts FOR DELETE USING (true);

CREATE TRIGGER update_contracts_updated_at BEFORE UPDATE ON public.contracts
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ==================== WORK ORDERS ====================
CREATE TABLE public.work_orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  order_number TEXT NOT NULL,
  vehicle TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('Utólagos extrák','Szerviz','Átadás előkészítés','Garanciális')),
  tasks JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'Tervezve' CHECK (status IN ('Tervezve','Folyamatban','Vár alkatrészre','Kész')),
  deadline DATE,
  assignee TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.work_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read work_orders" ON public.work_orders FOR SELECT USING (true);
CREATE POLICY "Public insert work_orders" ON public.work_orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update work_orders" ON public.work_orders FOR UPDATE USING (true);
CREATE POLICY "Public delete work_orders" ON public.work_orders FOR DELETE USING (true);

CREATE TRIGGER update_work_orders_updated_at BEFORE UPDATE ON public.work_orders
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ==================== CHANGES ====================
CREATE TABLE public.changes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT '',
  customer_name TEXT NOT NULL DEFAULT '-',
  vehicle TEXT NOT NULL DEFAULT '',
  impact TEXT[] NOT NULL DEFAULT '{}',
  severity TEXT NOT NULL DEFAULT 'Normál' CHECK (severity IN ('Kritikus','Fontos','Normál')),
  status TEXT NOT NULL DEFAULT 'Nyitott' CHECK (status IN ('Nyitott','Folyamatban','Megoldva')),
  change_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.changes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read changes" ON public.changes FOR SELECT USING (true);
CREATE POLICY "Public insert changes" ON public.changes FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update changes" ON public.changes FOR UPDATE USING (true);
CREATE POLICY "Public delete changes" ON public.changes FOR DELETE USING (true);

CREATE TRIGGER update_changes_updated_at BEFORE UPDATE ON public.changes
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
