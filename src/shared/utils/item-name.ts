export type ItemName = {
  article: 'el' | 'la';
  noun: string;
};

export function withArticle({ article, noun }: ItemName) {
  return `${article} ${noun}`;
}
