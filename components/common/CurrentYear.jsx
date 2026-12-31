"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};
const SERVER_YEAR = new Date().getFullYear();

export default function CurrentYear() {
  const year = useSyncExternalStore(
    emptySubscribe,
    () => new Date().getFullYear(),
    () => SERVER_YEAR
  );

  return <>{year}</>;
}
