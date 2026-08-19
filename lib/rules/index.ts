import type { Scheme } from "@/lib/rules/types";
import ignoaps from "@/lib/rules/ignoaps";
import ignwps from "@/lib/rules/ignwps";
import igndps from "@/lib/rules/igndps";
import nfsa from "@/lib/rules/nfsa";
import pmjay from "@/lib/rules/pmjay";
import pmkisan from "@/lib/rules/pmkisan";

export const SCHEMES: Scheme[] = [ignoaps, ignwps, igndps, nfsa, pmjay, pmkisan];
