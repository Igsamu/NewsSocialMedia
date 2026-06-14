export interface RssItem {
  id: number;
  medio: string;
  link: string;
}

export interface AdminStats {
  total: number;
  activeCount: number;
  inactive: RssItem[];
}