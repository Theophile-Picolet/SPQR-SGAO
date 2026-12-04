export type PageItem = number | "ellipsis-start" | "ellipsis-end";

// What a pagination shows for the page `page` out of `pageCount` (pages count from 1): all the pages up to 7,
// then always 7 items, so the bar does not change width while the user moves: 1 2 3 4 5 … 20, 1 … 8 9 10 … 20, 1 … 16 17 18 19 20.
export function getPageItems(page: number, pageCount: number): PageItem[] {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }
  if (page <= 4) {
    return [1, 2, 3, 4, 5, "ellipsis-end", pageCount];
  }
  if (page >= pageCount - 3) {
    return [
      1,
      "ellipsis-start",
      pageCount - 4,
      pageCount - 3,
      pageCount - 2,
      pageCount - 1,
      pageCount,
    ];
  }
  return [
    1,
    "ellipsis-start",
    page - 1,
    page,
    page + 1,
    "ellipsis-end",
    pageCount,
  ];
}
