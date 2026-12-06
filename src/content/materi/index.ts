import { skbMateri } from "./skb";
import { skdMateri } from "./skd";
import type { MateriSubject } from "./types";

export * from "./types";
export const allMateri: MateriSubject[] = [...skdMateri, ...skbMateri];
export const getMateri = (slug: string) => allMateri.find((m) => m.slug === slug);
export const topicCount = (m: MateriSubject) => m.topics.length;
