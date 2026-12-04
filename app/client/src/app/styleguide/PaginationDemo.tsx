"use client";

import { useState } from "react";
import Pagination from "@/components/Pagination";

// The style guide is a server page: the state of a working pagination lives in this small client component.
export default function PaginationDemo({ pageCount }: { pageCount: number }) {
  const [page, setPage] = useState(1);
  return (
    <Pagination page={page} pageCount={pageCount} onPageChange={setPage} />
  );
}
