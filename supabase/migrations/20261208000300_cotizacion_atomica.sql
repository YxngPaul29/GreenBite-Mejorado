-- Guarda la cotización y su notificación en la misma transacción.
CREATE OR REPLACE FUNCTION public.solicitar_cotizacion(
  p_paciente_id uuid,
  p_plantilla_id uuid,
  p_plan_nombre text,
  p_precio numeric,
  p_fecha_expiracion timestamptz
)
RETURNS SETOF public.cotizaciones
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
  nueva public.cotizaciones%ROWTYPE;
BEGIN
  INSERT INTO public.cotizaciones
    ("pacienteId", "plantillaId", "planNombre", precio, "fechaExpiracion", estado)
  VALUES
    (p_paciente_id, p_plantilla_id, p_plan_nombre, p_precio, p_fecha_expiracion, 'Pendiente')
  RETURNING * INTO nueva;

  INSERT INTO public.notificaciones (tipo, mensaje, "pacienteId", leida)
  VALUES ('cotizacion_creada',
    'Nueva cotización para el plan "' || nueva."planNombre" || '" por $' || to_char(nueva.precio, 'FM999999990.00') || '.',
    p_paciente_id, false);
  RETURN NEXT nueva;
END;
$$;
