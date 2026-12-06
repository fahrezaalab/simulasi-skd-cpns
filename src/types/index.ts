export type SubjectCode = "TWK" | "TIU" | "TKP";
export type Difficulty = "mudah" | "sedang" | "sulit";

export interface Testimonial {
  name: string;
  role: string;
  quote: string;
  initials: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}
