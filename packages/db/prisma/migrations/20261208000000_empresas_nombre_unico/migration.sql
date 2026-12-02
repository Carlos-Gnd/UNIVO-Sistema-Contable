-- El nombre de una empresa también es único, sin distinguir mayúsculas ni espacios de más (el NIT ya lo era).
-- La API lo valida antes de guardar con un mensaje claro; este índice es la segunda barrera.
CREATE UNIQUE INDEX "empresas_nombre_unico" ON "empresas" (lower(btrim("nombre")));
