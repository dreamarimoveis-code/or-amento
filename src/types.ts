export type Cat = "mo" | "mat" | "out";
export type Tier = "min" | "med" | "max";
export type Num = number | string;

export interface PriceRow {
  id: string;
  cat: Cat;
  nome: string;
  un: string;
  min: number;
  med: number;
  max: number;
  /** código estável para achar o preço mesmo se o nome for editado */
  k?: string;
}

export interface Item {
  id: string;
  cat: Cat;
  nome: string;
  un: string;
  qty: Num;
  price: Num;
  ref: Tier | "custom";
  min?: number;
  med?: number;
  max?: number;
  svc?: string;
}

export interface Quote {
  id: string;
  num: string;
  date: string;
  validity: Num;
  prazo: string;
  client: { name: string; doc: string; phone: string; email: string };
  obra: { addr: string; desc: string };
  items: Item[];
  bdi: Num;
  disc: Num;
  discType: "pct" | "val";
  entrada: Num;
  parcelas: Num;
  pagto: string;
  garantia: string;
  obs: string;
}

export interface HistoryEntry extends Quote {
  savedAt: number;
  total: number;
}

export interface Company {
  name: string;
  doc: string;
  phone: string;
  email: string;
  addr: string;
  foot: string;
  logo: string;
}

export interface ServiceMaterial {
  k: string;
  per: number;
  un?: string;
  div?: number;
}

export interface Service {
  id: string;
  icone: string;
  nome: string;
  dica: string;
  un: string;
  k: string;
  mats: ServiceMaterial[];
}
