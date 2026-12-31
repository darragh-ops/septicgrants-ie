import type { County } from "./counties";

export const EPA_2025_REPORT_URL =
  "https://www.epa.ie/publications/compliance--enforcement/waste-water/EPA-Domestic-Waste-Water-Treatment-Systems-Inspections-2025.pdf";

export interface InspectionRow {
  authority: string;
  completed: number;
  failureRate: string;
}

/**
 * EPA, Domestic Waste Water Treatment System Inspections 2025, Table 1
 * ("Inspection findings by local authority area"): inspections completed in 2025 and failure rate.
 * Transcribed from the published PDF. Dublin City Council has no row in Table 1.
 */
export const COUNTY_INSPECTIONS: Record<County, InspectionRow[]> = {
  Carlow: [{ authority: "Carlow County Council", completed: 22, failureRate: "27%" }],
  Cavan: [{ authority: "Cavan County Council", completed: 34, failureRate: "56%" }],
  Clare: [{ authority: "Clare County Council", completed: 97, failureRate: "40%" }],
  Cork: [
    { authority: "Cork County Council", completed: 136, failureRate: "56%" },
    { authority: "Cork City Council", completed: 11, failureRate: "82%" },
  ],
  Donegal: [{ authority: "Donegal County Council", completed: 126, failureRate: "67%" }],
  Dublin: [
    { authority: "Fingal County Council", completed: 1, failureRate: "100%" },
    { authority: "South Dublin County Council", completed: 4, failureRate: "25%" },
    { authority: "Dún Laoghaire-Rathdown County Council", completed: 25, failureRate: "48%" },
  ],
  Galway: [
    { authority: "Galway County Council", completed: 106, failureRate: "53%" },
    { authority: "Galway City Council", completed: 5, failureRate: "100%" },
  ],
  Kerry: [{ authority: "Kerry County Council", completed: 75, failureRate: "61%" }],
  Kildare: [{ authority: "Kildare County Council", completed: 46, failureRate: "41%" }],
  Kilkenny: [{ authority: "Kilkenny County Council", completed: 61, failureRate: "46%" }],
  Laois: [{ authority: "Laois County Council", completed: 22, failureRate: "95%" }],
  Leitrim: [{ authority: "Leitrim County Council", completed: 23, failureRate: "61%" }],
  Limerick: [{ authority: "Limerick City and County Council", completed: 126, failureRate: "60%" }],
  Longford: [{ authority: "Longford County Council", completed: 10, failureRate: "40%" }],
  Louth: [{ authority: "Louth County Council", completed: 13, failureRate: "38%" }],
  Mayo: [{ authority: "Mayo County Council", completed: 71, failureRate: "66%" }],
  Meath: [{ authority: "Meath County Council", completed: 65, failureRate: "75%" }],
  Monaghan: [{ authority: "Monaghan County Council", completed: 50, failureRate: "52%" }],
  Offaly: [{ authority: "Offaly County Council", completed: 47, failureRate: "96%" }],
  Roscommon: [{ authority: "Roscommon County Council", completed: 13, failureRate: "85%" }],
  Sligo: [{ authority: "Sligo County Council", completed: 7, failureRate: "57%" }],
  Tipperary: [{ authority: "Tipperary County Council", completed: 44, failureRate: "52%" }],
  Waterford: [{ authority: "Waterford City and County Council", completed: 24, failureRate: "75%" }],
  Westmeath: [{ authority: "Westmeath County Council", completed: 20, failureRate: "85%" }],
  Wexford: [{ authority: "Wexford County Council", completed: 125, failureRate: "64%" }],
  Wicklow: [{ authority: "Wicklow County Council", completed: 57, failureRate: "39%" }],
};
