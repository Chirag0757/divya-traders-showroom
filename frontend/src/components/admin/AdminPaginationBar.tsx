"use client";

import React from "react";
import { PaginationBar } from "@/components/PaginationBar";

interface AdminPaginationBarProps {
  pageNumber: number;
  pageSize: number;
  totalRecords: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
  loading?: boolean;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
}

export function AdminPaginationBar({
  pageSizeOptions = [10, 15, 25, 50],
  ...props
}: AdminPaginationBarProps) {
  return (
    <PaginationBar
      {...props}
      pageSizeOptions={pageSizeOptions}
      itemLabel="records"
      compact
    />
  );
}
