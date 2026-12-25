/** A note is a step on the scale (0 is the lowest C), then a length in beats. */
type Note = [step: number, beats: number];

const SCALE = [0, 2, 4, 5, 7, 9, 11];

const pitch = (step: number) =>
  196 *
  2 ** ((SCALE[((step % 7) + 7) % 7] + 12 * Math.floor(step / 7) + 5) / 12);

const JINGLE_BELLS: Note[] = [
  [2, 1],
  [2, 1],
  [2, 2],
  [2, 1],
  [2, 1],
  [2, 2],
  [2, 1],
  [4, 1],
  [0, 1.5],
  [1, 0.5],
  [2, 4],
  [3, 1],
  [3, 1],
  [3, 1.5],
  [3, 0.5],
  [3, 1],
  [2, 1],
  [2, 1],
  [2, 0.5],
  [2, 0.5],
  [4, 1],
  [4, 1],
  [3, 1],
  [1, 1],
  [0, 4],
];

const ODE_TO_JOY: Note[] = [
  [2, 1],
  [2, 1],
  [3, 1],
  [4, 1],
  [4, 1],
  [3, 1],
  [2, 1],
  [1, 1],
  [0, 1],
  [0, 1],
  [1, 1],
  [2, 1],
  [2, 1.5],
  [1, 0.5],
  [1, 2],
  [2, 1],
  [2, 1],
  [3, 1],
  [4, 1],
  [4, 1],
  [3, 1],
  [2, 1],
  [1, 1],
  [0, 1],
  [0, 1],
  [1, 1],
  [2, 1],
  [1, 1.5],
  [0, 0.5],
  [0, 2],
];

/** Carols in December, Beethoven the rest of the year. */
const isFestive = (date: Date) => date.getMonth() === 11;
const songFor = (date: Date) =>
  isFestive(date)
    ? { title: "Jingle Bells", notes: JINGLE_BELLS }
    : { title: "Ode to Joy", notes: ODE_TO_JOY };

export type { Note };
export { isFestive, pitch, songFor };
