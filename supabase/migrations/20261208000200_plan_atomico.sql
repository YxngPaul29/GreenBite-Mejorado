-- Serializa las asignaciones del mismo paciente y guarda el plan junto con su notificación.
CREATE OR REPLACE FUNCTION public.asignar_plan(
  p_paciente_id uuid,
  p_nombre text,
  p_plantilla_id uuid,
  p_fecha_fin timestamptz,
  p_semana jsonb
)
RETURNS SETOF public.planes
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
  nuevo public.planes%ROWTYPE;
BEGIN
  PERFORM 1 FROM public.pacientes WHERE id = p_paciente_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Paciente no encontrado.';
  END IF;
  UPDATE public.planes SET estado = 'Completado'
  WHERE "pacienteId" = p_paciente_id AND estado = 'Activo';
  INSERT INTO public.planes ("pacienteId", nombre, "plantillaId", estado, "fechaFin", semana)
  VALUES (p_paciente_id, p_nombre, p_plantilla_id, 'Activo', p_fecha_fin, p_semana)
  RETURNING * INTO nuevo;
  INSERT INTO public.notificaciones (tipo, mensaje, "pacienteId", leida)
  VALUES ('plan_asignado', 'Se ha asignado el plan "' || nuevo.nombre || '".', p_paciente_id, false);
  RETURN NEXT nuevo;
END;
$$;
