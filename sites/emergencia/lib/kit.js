// Kit de emergencia para 72 horas.
// Agua: Protección Civil de Cataluña fija 1,5 L por persona y día como mínimo para beber,
// y recomienda el doble si también se usa para cocinar.

export const LITROS_BEBER = 1.5;

export function agua({ personas = 1, dias = 3, cocinar = true }) {
  const porDia = LITROS_BEBER * (cocinar ? 2 : 1);
  const litros = personas * dias * porDia;
  return { litros, botellas15: Math.ceil(litros / 1.5), garrafas5: Math.ceil(litros / 5) };
}

/** Lista de comprobación según el hogar. */
export function lista({ personas = 1, bebes = 0, mascotas = 0, medicacion = false, dias = 3, cocinar = true }) {
  const a = agua({ personas: personas + bebes, dias, cocinar });
  const grupos = [
    {
      titulo: 'Agua y comida',
      items: [
        `${a.litros.toLocaleString('es-ES')} litros de agua embotellada (${a.botellas15} botellas de 1,5 L)`,
        `Comida para ${dias} días que no necesite frío ni cocción: conservas, legumbres cocidas, frutos secos, galletas`,
        'Abrelatas manual',
      ],
    },
    {
      titulo: 'Luz, energía e información',
      items: ['Linterna', 'Radio a pilas', 'Pilas de repuesto', 'Batería externa (cargador portátil) cargada'],
    },
    {
      titulo: 'Salud',
      items: [
        'Botiquín básico',
        medicacion ? `Medicación habitual para al menos ${dias} días y copia de las recetas` : 'Medicamentos que uséis habitualmente',
        'Gafas, audífonos y sus pilas, si los usáis',
      ],
    },
    {
      titulo: 'Documentos y dinero',
      items: ['Copias de DNI, tarjeta sanitaria y pólizas en una bolsa estanca', 'Algo de dinero en efectivo', 'Lista de teléfonos en papel (112 para emergencias)'],
    },
  ];
  if (bebes > 0) grupos.push({ titulo: 'Bebés', items: ['Pañales para 3 días', 'Leche de fórmula y agua para prepararla', 'Toallitas'] });
  if (mascotas > 0) grupos.push({ titulo: 'Mascotas', items: [`Comida para ${mascotas === 1 ? 'tu mascota' : `tus ${mascotas} mascotas`} y agua extra`, 'Correa o transportín', 'Su medicación, si la toma'] });
  return { agua: a, grupos };
}
