/** A Caesar cipher: every letter moved the same way round the alphabet. */
const shift = (text: string, by: number) =>
  text.replace(/[A-Z]/g, (letter) =>
    String.fromCharCode(
      ((((letter.charCodeAt(0) - 65 + by) % 26) + 26) % 26) + 65,
    ),
  );

export { shift };
