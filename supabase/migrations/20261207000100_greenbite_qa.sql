-- =============================================
-- GREENBITE - BASE DE DATOS LOCAL QA
-- =============================================

-- 1. PACIENTES
CREATE TABLE IF NOT EXISTS public.pacientes (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  email text NOT NULL UNIQUE,
  password text NOT NULL,
  edad integer DEFAULT 0,
  sexo text DEFAULT 'M',
  peso numeric DEFAULT 0,
  altura numeric DEFAULT 0,
  objetivo text DEFAULT 'sana',
  "nivelActividad" text DEFAULT 'moderado',
  estado text DEFAULT 'Activo',
  "mustChangePassword" boolean DEFAULT false,
  rol text DEFAULT 'paciente',
  "fechaRegistro" timestamptz DEFAULT now(),
  CONSTRAINT pacientes_pkey PRIMARY KEY (id)
);

-- 2. PLANTILLAS
CREATE TABLE IF NOT EXISTS public.plantillas (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  objetivo text,
  "desc" text,
  prot numeric DEFAULT 0,
  carb numeric DEFAULT 0,
  gras numeric DEFAULT 0,
  calorias numeric DEFAULT 2000,
  duracion integer DEFAULT 30,
  precio numeric DEFAULT 0,
  estado text DEFAULT 'activo',
  CONSTRAINT plantillas_pkey PRIMARY KEY (id)
);

-- 3. PLANES
CREATE TABLE IF NOT EXISTS public.planes (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  "pacienteId" uuid NOT NULL,
  nombre text DEFAULT 'Plan Personalizado',
  "plantillaId" uuid,
  estado text DEFAULT 'Activo',
  fecha timestamptz DEFAULT now(),
  "fechaFin" timestamptz,
  semana jsonb DEFAULT '{}'::jsonb,
  CONSTRAINT planes_pkey PRIMARY KEY (id),
  CONSTRAINT "planes_pacienteId_fkey"
    FOREIGN KEY ("pacienteId")
    REFERENCES public.pacientes(id),
  CONSTRAINT "planes_plantillaId_fkey"
    FOREIGN KEY ("plantillaId")
    REFERENCES public.plantillas(id)
);

-- 4. COTIZACIONES
CREATE TABLE IF NOT EXISTS public.cotizaciones (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  "pacienteId" uuid NOT NULL,
  "plantillaId" uuid,
  "planNombre" text,
  precio numeric DEFAULT 0,
  fecha timestamptz DEFAULT now(),
  "fechaExpiracion" timestamptz,
  estado text DEFAULT 'Pendiente',
  CONSTRAINT cotizaciones_pkey PRIMARY KEY (id),
  CONSTRAINT "cotizaciones_pacienteId_fkey"
    FOREIGN KEY ("pacienteId")
    REFERENCES public.pacientes(id),
  CONSTRAINT "cotizaciones_plantillaId_fkey"
    FOREIGN KEY ("plantillaId")
    REFERENCES public.plantillas(id)
);

-- 5. PAGOS
CREATE TABLE IF NOT EXISTS public.pagos (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  "cotizacionId" uuid,
  "pacienteId" uuid NOT NULL,
  "planNombre" text,
  monto numeric DEFAULT 0,
  metodo text DEFAULT 'Tarjeta',
  "tarjetaUltimos4" text,
  referencia text,
  estado text DEFAULT 'Pendiente',
  fecha timestamptz DEFAULT now(),
  CONSTRAINT pagos_pkey PRIMARY KEY (id),
  CONSTRAINT "pagos_cotizacionId_fkey"
    FOREIGN KEY ("cotizacionId")
    REFERENCES public.cotizaciones(id),
  CONSTRAINT "pagos_pacienteId_fkey"
    FOREIGN KEY ("pacienteId")
    REFERENCES public.pacientes(id)
);

-- 6. NOTIFICACIONES
CREATE TABLE IF NOT EXISTS public.notificaciones (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  tipo text DEFAULT 'general',
  mensaje text,
  "pacienteId" uuid,
  leida boolean DEFAULT false,
  fecha timestamptz DEFAULT now(),
  CONSTRAINT notificaciones_pkey PRIMARY KEY (id),
  CONSTRAINT "notificaciones_pacienteId_fkey"
    FOREIGN KEY ("pacienteId")
    REFERENCES public.pacientes(id)
);

-- 7. CUMPLIMIENTO
CREATE TABLE IF NOT EXISTS public.cumplimiento (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  "pacienteId" uuid NOT NULL,
  dia text NOT NULL,
  "comidaId" text NOT NULL,
  completado boolean DEFAULT false,
  CONSTRAINT cumplimiento_pkey PRIMARY KEY (id),
  CONSTRAINT "cumplimiento_pacienteId_fkey"
    FOREIGN KEY ("pacienteId")
    REFERENCES public.pacientes(id)
);

-- 8. HISTORIAL DE PESO
CREATE TABLE IF NOT EXISTS public.peso_historial (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  "pacienteId" uuid NOT NULL,
  peso numeric NOT NULL,
  fecha timestamptz DEFAULT now(),
  CONSTRAINT peso_historial_pkey PRIMARY KEY (id),
  CONSTRAINT "peso_historial_pacienteId_fkey"
    FOREIGN KEY ("pacienteId")
    REFERENCES public.pacientes(id)
);
