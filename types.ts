
export interface WaterSDIInputs {
  tInitial: number; // segundos para los primeros 500ml (t0)
  tFinal: number;   // segundos para los segundos 500ml (tf)
  tTotal: number;   // minutos de duración de la prueba (5, 10, 15)
}

export interface WaterSDIResults {
  sdiValue: number;
  pluggingPercent: number;
  classification: 'Excelente' | 'Aceptable' | 'Pobre' | 'Inaceptable';
  isReliable: boolean;
}

export interface InsightResponse {
  summary: string;
  advice: string[];
  technicalContext?: string;
}
