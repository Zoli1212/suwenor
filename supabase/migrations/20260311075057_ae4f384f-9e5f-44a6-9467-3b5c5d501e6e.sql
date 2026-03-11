
-- Inspections table
CREATE TABLE public.inspections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL DEFAULT 'handover' CHECK (type IN ('handover', 'return')),
  vehicle_name text NOT NULL,
  vehicle_plate text NOT NULL DEFAULT '',
  customer_name text NOT NULL,
  inspection_date timestamptz NOT NULL DEFAULT now(),
  km_reading integer,
  fuel_level integer,
  gas_level integer,
  water_level integer,
  battery_level integer,
  tire_pressure jsonb DEFAULT '{"front_left": null, "front_right": null, "rear_left": null, "rear_right": null}',
  accessories jsonb DEFAULT '[]',
  notes text DEFAULT '',
  signature_data text,
  linked_inspection_id uuid REFERENCES public.inspections(id),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'completed', 'signed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.inspections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read inspections" ON public.inspections FOR SELECT TO public USING (true);
CREATE POLICY "Public insert inspections" ON public.inspections FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Public update inspections" ON public.inspections FOR UPDATE TO public USING (true);
CREATE POLICY "Public delete inspections" ON public.inspections FOR DELETE TO public USING (true);

-- Inspection damages table
CREATE TABLE public.inspection_damages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  inspection_id uuid REFERENCES public.inspections(id) ON DELETE CASCADE NOT NULL,
  zone text NOT NULL,
  description text NOT NULL DEFAULT '',
  severity text NOT NULL DEFAULT 'enyhe' CHECK (severity IN ('enyhe', 'közepes', 'súlyos')),
  photos text[] DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.inspection_damages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read inspection_damages" ON public.inspection_damages FOR SELECT TO public USING (true);
CREATE POLICY "Public insert inspection_damages" ON public.inspection_damages FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Public update inspection_damages" ON public.inspection_damages FOR UPDATE TO public USING (true);
CREATE POLICY "Public delete inspection_damages" ON public.inspection_damages FOR DELETE TO public USING (true);

-- Storage bucket for inspection photos
INSERT INTO storage.buckets (id, name, public) VALUES ('inspection-photos', 'inspection-photos', true);

CREATE POLICY "Public upload inspection photos" ON storage.objects FOR INSERT TO public WITH CHECK (bucket_id = 'inspection-photos');
CREATE POLICY "Public read inspection photos" ON storage.objects FOR SELECT TO public USING (bucket_id = 'inspection-photos');
CREATE POLICY "Public delete inspection photos" ON storage.objects FOR DELETE TO public USING (bucket_id = 'inspection-photos');

-- Updated_at trigger
CREATE TRIGGER update_inspections_updated_at BEFORE UPDATE ON public.inspections FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
