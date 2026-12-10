import type { ConsultableSaldo } from "./consultableSaldo.js";
import type { ConsultablePago } from "./consultablePago.js";
import type { Abonable } from "./abonable.js";

export interface Pagable extends
    ConsultableSaldo,
    ConsultablePago,
    Abonable { }
