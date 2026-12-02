-- «Hoy» del kardex es la fecha de El Salvador, no la del servidor (UTC): entre las 18:00 y las 24:00 locales la fecha UTC
-- ya es la del día siguiente y se aceptaría «mañana». Reemplaza la función de 20261207000000 con la misma lógica.
CREATE OR REPLACE FUNCTION interno.movimientos_inventario_validar() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  existencias numeric;
BEGIN
  PERFORM 1 FROM productos WHERE id = NEW.producto_id AND empresa_id = NEW.empresa_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'El producto no pertenece a la empresa del movimiento' USING ERRCODE = 'foreign_key_violation';
  END IF;
  PERFORM 1 FROM sucursales WHERE id = NEW.sucursal_id AND empresa_id = NEW.empresa_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'La sucursal no pertenece a la empresa del movimiento' USING ERRCODE = 'foreign_key_violation';
  END IF;

  IF NEW.fecha > (now() AT TIME ZONE 'America/El_Salvador')::date THEN
    RAISE EXCEPTION 'La fecha del movimiento no puede ser posterior a hoy' USING ERRCODE = 'check_violation';
  END IF;

  IF EXISTS (SELECT 1 FROM movimientos_inventario
             WHERE producto_id = NEW.producto_id AND sucursal_id = NEW.sucursal_id AND fecha > NEW.fecha) THEN
    RAISE EXCEPTION 'No se puede registrar un movimiento anterior al último del producto en la sucursal'
      USING ERRCODE = 'check_violation';
  END IF;

  IF NEW.tipo = 'salida' THEN
    SELECT coalesce(sum(CASE tipo WHEN 'entrada' THEN cantidad ELSE -cantidad END), 0) INTO existencias
    FROM movimientos_inventario WHERE producto_id = NEW.producto_id AND sucursal_id = NEW.sucursal_id;
    IF NEW.cantidad > existencias THEN
      RAISE EXCEPTION 'Existencia insuficiente: hay % y se piden %', existencias, NEW.cantidad
        USING ERRCODE = 'check_violation';
    END IF;
  END IF;
  RETURN NEW;
END $$;
