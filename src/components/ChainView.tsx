import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { Link } from "react-router-dom";

interface ChainViewProps {
  stemId: Id<"stems">;
}

export function ChainView({ stemId }: ChainViewProps) {
  const chain = useQuery(api.stems.getChain, { id: stemId });
  const remixCount = useQuery(api.stems.getRemixCount, { id: stemId });

  if (!chain) {
    return (
      <div className="text-text-secondary text-xs animate-pulse py-4">
        Loading chain...
      </div>
    );
  }

  const { ancestors, current } = chain;
  const showCollapsed = ancestors.length > 5;
  const visibleAncestors = showCollapsed
    ? [...ancestors.slice(0, 3), null, ...ancestors.slice(-2)]
    : ancestors;

  return (
    <div className="border-t border-bg-elevated pt-4">
      <h3 className="text-text-secondary text-xs font-mono uppercase tracking-wider mb-3">
        Chain {ancestors.length > 0 ? `(depth ${current.depth})` : ""}
      </h3>

      <div className="space-y-1">
        {visibleAncestors.map((ancestor, i) => {
          if (!ancestor) {
            return (
              <div key="ellipsis" className="text-text-secondary text-xs pl-4 py-1">
                ... {ancestors.length - 5} more
              </div>
            );
          }
          return (
            <Link
              key={ancestor._id}
              to={`/s/${ancestor._id}`}
              className="flex items-center gap-2 text-xs text-text-secondary hover:text-accent transition-colors py-1"
            >
              <span className="text-text-secondary/40">
                {"  ".repeat(Math.min(i, 4))}
                {i > 0 ? "└→" : ""}
              </span>
              <span className="font-mono">
                {ancestor.depth === 0 ? "Original" : `Remix #${ancestor.depth}`}
              </span>
            </Link>
          );
        })}

        {/* Current stem */}
        <div className="flex items-center gap-2 text-xs text-accent py-1">
          <span className="text-accent/40">
            {"  ".repeat(Math.min(ancestors.length, 4))}
            {ancestors.length > 0 ? "└→" : ""}
          </span>
          <span className="font-mono font-medium">This stem</span>
        </div>
      </div>

      {/* Remix count */}
      {remixCount !== undefined && remixCount > 0 && (
        <Link
          to={`/s/${stemId}`}
          className="inline-block mt-3 text-xs text-text-secondary hover:text-accent transition-colors font-mono"
        >
          {remixCount} remix{remixCount !== 1 ? "es" : ""}
        </Link>
      )}
    </div>
  );
}
