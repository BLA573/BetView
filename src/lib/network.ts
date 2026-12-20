interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

/**
 * Returns true when the browser reports Data Saver mode or a slow mobile connection
 * (slow-2g, 2g, or 3g), so heavy embeds like external 360° viewers can be deferred.
 */
export function isConstrainedConnection(): boolean {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & {
    connection?: NetworkInformationLike;
    mozConnection?: NetworkInformationLike;
    webkitConnection?: NetworkInformationLike;
  };
  const conn = nav.connection || nav.mozConnection || nav.webkitConnection;
  if (!conn) return false;
  if (conn.saveData) return true;
  return conn.effectiveType === "slow-2g" || conn.effectiveType === "2g" || conn.effectiveType === "3g";
}
