import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  ...nextVitals,
  {
    rules: {
      // Pages are saved for offline use, so the first drawing must be the same
      // for everybody. What only this device knows (its storage, clock, address,
      // GPS) is read in an effect right after, which is what this rule forbids.
      "react-hooks/set-state-in-effect": "off",
      // Only about the React Compiler, which this site does not use.
      "react-hooks/incompatible-library": "off",
    },
  },
  globalIgnores([".next/**", ".netlify/**", ".vercel/**", "next-env.d.ts"]),
]);
