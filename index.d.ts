export declare const stationData: string;
export interface StationLine {
  operator: string;
  name: string;
}
export interface Station {
  id: string;
  name: string;
  lat: number;
  lng: number;
  lines: readonly StationLine[];
  prefecture: string;
  kana?: string;
  roman?: string;
  prefectureMethod?: 'polygon' | 'nearest';
}
/** 初回に展開した配列を共有します。読み取り専用として扱ってください。 */
export declare function stations(): readonly Station[];
