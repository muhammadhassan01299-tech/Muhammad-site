import { useEffect, useState } from "react";
import type { ContentCollection, ContentRow, PublicContent } from "../data/content";
import { supabase } from "../lib/supabase";

export function usePublicContent<T extends Record<string, unknown>>(
  collection: ContentCollection,
  fallback: ContentRow<T>[],
) {
  const [items, setItems] = useState<PublicContent<T>[]>(() => fallback.map(mergeRow));

  useEffect(() => {
    let active = true;
    if (!supabase) return () => { active = false; };

    void supabase
      .from("site_content")
      .select("id, collection, slug, title, description, data, published, sort_order")
      .eq("collection", collection)
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .then(({ data, error }) => {
        // Keep the built-in content when the database has no published rows yet (for example before seed.sql is run).
        if (active && !error && data && data.length > 0) setItems(data.map((row) => mergeRow(row as unknown as ContentRow<T>)));
      });

    return () => { active = false; };
  }, [collection]);

  return items;
}

function mergeRow<T extends Record<string, unknown>>(row: ContentRow<T>): PublicContent<T> {
  return { ...row, ...row.data };
}
