import common from "./id/common.json";
import contribute from "./id/contribute.json";
import home from "./id/home.json";
import pages from "./id/pages.json";
import trail from "./id/trail.json";
import trails from "./id/trails.json";

/** English sentence -> Indonesian, for everything the site itself says. Mountain data is translated by the API. */
export const ID: Record<string, string> = { ...contribute, ...pages, ...trails, ...trail, ...home, ...common };
