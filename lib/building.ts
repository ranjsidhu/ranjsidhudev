import { DEFAULT_PAINT, PAINTS } from "@/constants/paints";

/**
 * The building's two settings, time of day and facade paint, live as data
 * attributes on <html>. CSS reads them directly, and BOOT_SCRIPT can set them
 * before first paint so returning visitors don't see a flash.
 */
export type Time = "day" | "night";

const TIME_KEY = "building-time";
const PAINT_KEY = "building-paint";

const paintSlugs = PAINTS.map((paint) => paint.slug);

/** Runs inline in <head>. Without a saved choice, it follows the local clock. */
export const BOOT_SCRIPT = `(function(){var d=document.documentElement,t,p;try{t=localStorage.getItem("${TIME_KEY}");p=localStorage.getItem("${PAINT_KEY}")}catch(e){}var h=new Date().getHours();d.dataset.time=t==="day"||t==="night"?t:h>=7&&h<19?"day":"night";if(${JSON.stringify(paintSlugs)}.indexOf(p)>-1)d.dataset.paint=p})()`;

const listeners = new Set<() => void>();

export const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const set = (attribute: "time" | "paint", key: string, value: string) => {
  document.documentElement.dataset[attribute] = value;
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage can be blocked; the choice then lasts until the next page load.
  }
  for (const listener of listeners) listener();
};

export const getTime = (): Time =>
  document.documentElement.dataset.time === "night" ? "night" : "day";

export const toggleTime = () =>
  set("time", TIME_KEY, getTime() === "day" ? "night" : "day");

export const getPaint = (): string =>
  document.documentElement.dataset.paint ?? DEFAULT_PAINT;

export const setPaint = (slug: string) => {
  if (paintSlugs.includes(slug)) set("paint", PAINT_KEY, slug);
};
