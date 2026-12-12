export type PageRange = {
  page: number;
  pageSize: number;
  skip: number;
  take: number;
};

export type PageInfo = {
  page: number;
  pageCount: number;
  total: number;
};

export function parsePage(
  searchParams: URLSearchParams,
  pageSize: number,
  paramName = "page",
): PageRange {
  const raw = Number(searchParams.get(paramName) ?? "1");
  const page = Number.isFinite(raw) && raw >= 1 ? Math.floor(raw) : 1;
  return { page, pageSize, skip: (page - 1) * pageSize, take: pageSize };
}

export function pageInfo(total: number, range: PageRange): PageInfo {
  return {
    page: range.page,
    pageCount: Math.max(1, Math.ceil(total / range.pageSize)),
    total,
  };
}

export const LIST_PAGE_SIZE = 12;
export const ADMIN_PAGE_SIZE = 20;
