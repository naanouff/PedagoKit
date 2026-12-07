/**
 * @pedagokit/sdk — point d’entrée racine.
 * Préférer les subpaths `./core`, `./ui`, `./cli`, `./tokens.css`.
 */

export const PEDAGOKIT_VERSION = "0.1.0-dev";

export type PedagoKitMeta = {
  name: "PedagoKit";
  version: string;
  design: "editorial-clean";
};

export function getPedagoKitMeta(): PedagoKitMeta {
  return {
    name: "PedagoKit",
    version: PEDAGOKIT_VERSION,
    design: "editorial-clean",
  };
}

export * from "./core";
export * from "./cli";

