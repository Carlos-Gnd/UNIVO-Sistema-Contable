-- Un movimiento de kardex con fecha futura congela el producto en la sucursal: los movimientos son inmutables y el
-- trigger rechaza cualquier movimiento con fecha anterior a la del último. Se rechaza la fecha posterior a hoy.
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

  IF NEW.fecha > current_date THEN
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
