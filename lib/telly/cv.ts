import { CV_PARTS } from "@/constants";

type Cv = { name: string; role: string; skills: string[]; referee: string };

/**
 * The CV for the nth pull of the lever. Each list is stepped through at its own
 * pace, so it takes hundreds of pulls to see the same one twice.
 */
const makeCv = (n: number): Cv => {
  const { name, role, skill, referee } = CV_PARTS;
  const first = (n * 3) % skill.length;
  return {
    name: name[n % name.length],
    role: role[n % role.length],
    skills: [skill[first], skill[(first + 1) % skill.length]],
    referee: referee[Math.floor(n / 2) % referee.length],
  };
};

export type { Cv };
export { makeCv };
