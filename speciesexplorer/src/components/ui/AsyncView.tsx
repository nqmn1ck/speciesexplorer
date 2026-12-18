import type { ReactNode } from "react";
import { Banner, CenteredSpinner, EmptyState } from "./Feedback";

type Props = {
  loading: boolean;
  error?: string | null;
  isEmpty?: boolean;
  onRetry?: () => void;
  /** Shown while loading. Defaults to a spinner. Pass skeleton rows for lists. */
  loadingFallback?: ReactNode;
  errorTitle?: string;
  emptyTitle?: string;
  emptyMessage?: string;
  emptyAction?: ReactNode;
  children: ReactNode;
};

/**
 * Generic wrapper for any feature that loads data. Chooses loading / error / empty / content
 * so each feature doesn't repeat that logic. Use it around the species list, the map overlay
 * and the species details.
 */
export function AsyncView({
  loading, error, isEmpty, onRetry, loadingFallback,
  errorTitle = "Couldn't load data",
  emptyTitle = "Nothing to show",
  emptyMessage, emptyAction, children,
}: Props) {
  if (loading) return <>{loadingFallback ?? <CenteredSpinner />}</>;
  if (error) return <Banner title={errorTitle} message={error} onRetry={onRetry} />;
  if (isEmpty) return <EmptyState title={emptyTitle} message={emptyMessage} action={emptyAction} />;
  return <>{children}</>;
}
