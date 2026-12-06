export interface MateriTopic {
  slug: string;
  name: string;
  summary: string;
  points: string[];
}

export interface MateriExample {
  q: string;
  options: string[];
  key: number; // indeks opsi benar
  explain: string;
}

export interface MateriSubject {
  slug: string;
  group: "SKD" | "SKB";
  code: string;
  name: string;
  intro: string;
  tips: string[];
  topics: MateriTopic[];
  examples: MateriExample[];
  /** Tautan latihan (paket) untuk subjek ini. */
  practice: { label: string; href: string };
}

export const t = (slug: string, name: string, summary: string, ...points: string[]): MateriTopic => ({ slug, name, summary, points });
