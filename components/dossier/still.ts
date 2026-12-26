import { createContext, useContext } from "react";

/** Whether nothing should move unless it's being held. */
const StillContext = createContext(false);
const useStill = () => useContext(StillContext);

export { StillContext, useStill };
