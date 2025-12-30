
export const getWaterSDIClassification = (sdi: number): 'Excelente' | 'Aceptable' | 'Pobre' | 'Inaceptable' => {
  if (sdi < 1) return 'Excelente';
  if (sdi < 3) return 'Aceptable';
  if (sdi < 5) return 'Pobre';
  return 'Inaceptable';
};

export const getStatusColor = (sdi: number): string => {
  if (sdi < 3) return 'text-green-500';
  if (sdi < 5) return 'text-amber-500';
  return 'text-red-500';
};

export const getStatusBg = (sdi: number): string => {
  if (sdi < 3) return 'bg-green-500/10 text-green-600';
  if (sdi < 5) return 'bg-amber-500/10 text-amber-600';
  return 'bg-red-500/10 text-red-600';
};
