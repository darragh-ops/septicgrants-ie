export const COUNTIES = [
  "Carlow",
  "Cavan",
  "Clare",
  "Cork",
  "Donegal",
  "Dublin",
  "Galway",
  "Kerry",
  "Kildare",
  "Kilkenny",
  "Laois",
  "Leitrim",
  "Limerick",
  "Longford",
  "Louth",
  "Mayo",
  "Meath",
  "Monaghan",
  "Offaly",
  "Roscommon",
  "Sligo",
  "Tipperary",
  "Waterford",
  "Westmeath",
  "Wexford",
  "Wicklow",
] as const;

export type County = (typeof COUNTIES)[number];

export function countySlug(county: string): string {
  return county.toLowerCase();
}

export function countyFromSlug(slug: string): County | null {
  const match = COUNTIES.find((county) => countySlug(county) === slug.toLowerCase());
  return match ?? null;
}

export function isCounty(value: string): value is County {
  return (COUNTIES as readonly string[]).includes(value);
}

/** Local authority that administers DWWTS grants. Dublin is one county with four councils. */
export const COUNTY_COUNCILS: Record<County, string> = {
  Carlow: "Carlow County Council",
  Cavan: "Cavan County Council",
  Clare: "Clare County Council",
  Cork: "Cork County Council and Cork City Council",
  Donegal: "Donegal County Council",
  Dublin: "Dublin City Council, Fingal, South Dublin and Dún Laoghaire-Rathdown",
  Galway: "Galway County Council and Galway City Council",
  Kerry: "Kerry County Council",
  Kildare: "Kildare County Council",
  Kilkenny: "Kilkenny County Council",
  Laois: "Laois County Council",
  Leitrim: "Leitrim County Council",
  Limerick: "Limerick City and County Council",
  Longford: "Longford County Council",
  Louth: "Louth County Council",
  Mayo: "Mayo County Council",
  Meath: "Meath County Council",
  Monaghan: "Monaghan County Council",
  Offaly: "Offaly County Council",
  Roscommon: "Roscommon County Council",
  Sligo: "Sligo County Council",
  Tipperary: "Tipperary County Council",
  Waterford: "Waterford City and County Council",
  Westmeath: "Westmeath County Council",
  Wexford: "Wexford County Council",
  Wicklow: "Wicklow County Council",
};

export const COUNTY_NOTES: Record<County, string> = {
  Carlow:
    "Rural homes across Carlow still rely on septic tanks and small treatment systems. The grant, where it applies, is administered by Carlow County Council.",
  Cavan:
    "Cavan has a large rural housing stock on wells and septic systems. Catchment assessments and council inspections decide whether a grant letter is issued.",
  Clare:
    "From the Burren fringes to the Shannon estuary, Clare sites often have shallow soil or rock. A site assessment decides whether a tank, a treatment plant, or a raised percolation area is suitable.",
  Cork:
    "Cork’s rural townlands are served by Cork County Council, with Cork City Council covering the city area. Grant rules are national; the local council processes the application.",
  Donegal:
    "Donegal has a large rural housing stock on private wastewater systems, and a high share of the systems inspected in 2025 failed.",
  Dublin:
    "Most Dublin homes are on the public sewer. Where a house still uses a septic tank or treatment system, the relevant Dublin local authority handles inspections and grants.",
  Galway:
    "Galway’s countryside, islands and lake catchments include many homes on private wastewater systems. Galway County Council or Galway City Council administers the local process.",
  Kerry:
    "Kerry’s rural homes, including houses near rivers, lakes and the coast, often depend on septic tanks. Kerry County Council is the grant and inspection authority.",
  Kildare:
    "Outside the towns on public sewers, Kildare still has rural houses on septic systems. Kildare County Council handles advisory notices and grant claims.",
  Kilkenny:
    "Kilkenny’s rural housing relies widely on domestic wastewater systems. The county council processes inspection follow-up and grant paperwork.",
  Laois:
    "Laois has a high rural share of private wastewater systems. A failed inspection or a catchment letter is the usual route into the grant schemes.",
  Leitrim:
    "Leitrim’s dispersed rural housing and wet ground make percolation a common constraint. Leitrim County Council administers grants for qualifying systems.",
  Limerick:
    "Limerick City and County Council covers both the city and the rural county. Grant eligibility still depends on an inspection notice or a confirmed catchment or high-status letter.",
  Longford:
    "Longford’s rural homes commonly use septic tanks. Longford County Council is the contact for inspections, advisory notices and grant claims.",
  Louth:
    "Louth is more urban than many counties, but rural houses away from the sewer still use private systems. Louth County Council administers the schemes locally.",
  Mayo:
    "Mayo has extensive rural settlement and sensitive waters. Mayo County Council handles local inspections and grant applications.",
  Meath:
    "Meath’s rural hinterland includes many septic systems. Meath County Council processes grants once the homeowner has the relevant notice or eligibility letter.",
  Monaghan:
    "Monaghan’s drumlin landscape and rural housing mean private wastewater systems are common. The county council administers the local grant process.",
  Offaly:
    "Offaly’s rural homes often sit on peat or poorly draining ground, which can rule out a simple tank replacement. A site assessment comes before any quote.",
  Roscommon:
    "Roscommon has a strongly rural housing pattern and many private wells. Roscommon County Council handles inspections and grant claims.",
  Sligo:
    "Sligo’s rural townlands and coastal catchments include many domestic systems. Sligo County Council is the local grant authority.",
  Tipperary:
    "Tipperary County Council covers a large rural county. Grant amounts are set nationally; the council decides the approved cost of the works.",
  Waterford:
    "Waterford City and County Council administers DWWTS inspections and grants for homes that are not connected to a public sewer.",
  Westmeath:
    "Westmeath’s lakes and rural housing make wastewater a water-quality issue as well as a household one. The county council processes qualifying grant claims.",
  Wexford:
    "Wexford has a large rural population on private systems. Wexford County Council handles advisory notices and grant paperwork.",
  Wicklow:
    "Wicklow’s rural houses, including upland sites with difficult ground, often need a site-specific design. Wicklow County Council administers the schemes locally.",
};
