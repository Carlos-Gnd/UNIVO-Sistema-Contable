-- Cambiar el tipo o la naturaleza de una cuenta con movimientos reclasifica de forma retroactiva las balanzas, los
-- estados y el cierre anual, que leen esos campos de la cuenta viva. Se rechaza igual que el cambio de código.
CREATE FUNCTION interno.cuentas_tipo_naturaleza_con_movimientos() RETURNS trigger
LANGUAGE plpgsql SET search_path = public, pg_temp AS $$
BEGIN
  IF (NEW.tipo IS DISTINCT FROM OLD.tipo OR NEW.naturaleza IS DISTINCT FROM OLD.naturaleza)
     AND EXISTS (SELECT 1 FROM partida_detalles WHERE cuenta_id = OLD.id) THEN
    RAISE EXCEPTION 'No se puede cambiar el tipo ni la naturaleza de la cuenta % porque tiene movimientos', OLD.codigo;
  END IF;
  RETURN NEW;
END $$;

REVOKE ALL ON FUNCTION interno.cuentas_tipo_naturaleza_con_movimientos() FROM PUBLIC;
COMMENT ON FUNCTION interno.cuentas_tipo_naturaleza_con_movimientos() IS 'Trigger de cuentas: el tipo y la naturaleza son fijos cuando la cuenta ya tiene movimientos.';

CREATE TRIGGER cuentas_tipo_naturaleza_con_movimientos BEFORE UPDATE OF tipo, naturaleza ON cuentas
  FOR EACH ROW EXECUTE FUNCTION interno.cuentas_tipo_naturaleza_con_movimientos();
