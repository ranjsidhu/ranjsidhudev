import { useSyncExternalStore } from "react";
import { DEFAULT_PAINT } from "@/constants/paints";
import { getPaint, getTime, subscribe, type Time } from "@/lib/building";

export const useTime = (): Time =>
  useSyncExternalStore(subscribe, getTime, () => "day");

export const usePaint = (): string =>
  useSyncExternalStore(subscribe, getPaint, () => DEFAULT_PAINT);
