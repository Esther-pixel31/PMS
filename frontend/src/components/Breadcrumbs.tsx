import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface Crumb {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: Crumb[];
  left?: React.ReactNode;
}

export default function Breadcrumbs({ items, left }: BreadcrumbsProps) {
  return (
    <div className="px-4 sm:px-6 lg:px-8 pt-6 pb-2 flex flex-wrap items-center justify-between gap-2">
      <div>{left}</div>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <span key={i} className="flex items-center gap-2">
              {i > 0 && <ChevronRight size={14} className="text-gray-300" />}
              {item.href && !isLast ? (
                <Link href={item.href} className="text-gray-500 hover:text-blue-600">
                  {item.label}
                </Link>
              ) : (
                <span className={isLast ? "text-gray-900 font-medium" : "text-gray-500"}>
                  {item.label}
                </span>
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
}