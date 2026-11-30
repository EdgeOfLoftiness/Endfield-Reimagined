/**
 * @name Endfield Reimagined
 * @author Hins
 * @description League client interface in the Endfield · Nocturno style, built on ReimaginedLC 0.2.37 by Gian (kyso1), MIT license. Frozen build: it never updates itself.
 */

import { init as appInit, load as appLoad } from "./app/index.js";

export function init(context) {
  return appInit(context);
}

export function load() {
  return appLoad();
}
