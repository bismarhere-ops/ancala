export type Vars = Record<string, string | number>;

/** Looks up a sentence by its English and fills in {name} placeholders. */
export type T = (text: string, vars?: Vars) => string;

export function makeT(dict: Record<string, string> | null): T {
  return (text, vars) => {
    const s = dict?.[text] ?? text;
    return vars ? s.replace(/\{(\w+)\}/g, (whole, k: string) => (k in vars ? String(vars[k]) : whole)) : s;
  };
}
