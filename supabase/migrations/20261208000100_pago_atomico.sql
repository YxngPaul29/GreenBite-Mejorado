-- Registra el pago y cambia el estado de la cotización en una sola transacción.
CREATE OR REPLACE FUNCTION public.registrar_pago_cotizacion(
  p_cotizacion_id uuid,
  p_paciente_id uuid,
  p_tarjeta_ultimos4 text,
  p_referencia text
)
RETURNS SETOF public.pagos
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
  cotizacion public.cotizaciones%ROWTYPE;
BEGIN
  SELECT * INTO cotizacion
  FROM public.cotizaciones
  WHERE id = p_cotizacion_id AND "pacienteId" = p_paciente_id
  FOR UPDATE;

  IF NOT FOUND OR cotizacion.estado <> 'Pendiente' THEN
    RAISE EXCEPTION 'La cotización ya no está pendiente.';
  END IF;

  IF cotizacion."fechaExpiracion" < now() THEN
    UPDATE public.cotizaciones SET estado = 'Expirada' WHERE id = p_cotizacion_id;
    RETURN;
  END IF;

  UPDATE public.cotizaciones SET estado = 'Pagada' WHERE id = p_cotizacion_id;
  RETURN QUERY
  INSERT INTO public.pagos (
    "cotizacionId", "pacienteId", "planNombre", monto, metodo,
    "tarjetaUltimos4", referencia, estado
  )
  VALUES (
    cotizacion.id, cotizacion."pacienteId", cotizacion."planNombre", cotizacion.precio,
    'Tarjeta', p_tarjeta_ultimos4, p_referencia, 'Pagado'
  )
  RETURNING *;
END;
$$;
