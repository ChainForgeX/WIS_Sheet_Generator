import path from "path";
import { fileURLToPath } from "url";

const templateDirectory = path.dirname(fileURLToPath(import.meta.url));

/**
 * The template workbooks are intentionally checked into the application.  They
 * contain the approved columns, merged cells, symbols, signature blocks and
 * revision records for each procedure and are used as the starting point for
 * every generated WIS.
 */
export const WIS_TEMPLATES = Object.freeze({
  "plc-backup-upload": {
    id: "plc-backup-upload",
    label: "PLC Backup Upload",
    fileName: "plc-backup-upload.xlsx",
    procedure: "PLC Backup Upload",
  },
  "long-travel-drive-geared-motor": {
    id: "long-travel-drive-geared-motor",
    label: "Long Travel Drive Geared Motor Replacement",
    fileName: "long-travel-drive-geared-motor.xlsx",
    procedure: "Long Travel Drive Geared Motor Replacement",
  },
  "clamp-lift-axis-belt-tension": {
    id: "clamp-lift-axis-belt-tension",
    label: "Clamp and Lift Axis Belt Tension Measurement and Replacement",
    fileName: "clamp-lift-axis-belt-tension.xlsx",
    procedure: "Clamp and Lift Axis Belt Tension Measurement and Replacement",
  },
});

export function getWisTemplate(templateId) {
  const template = WIS_TEMPLATES[templateId];
  if (!template) return null;
  return { ...template, path: path.join(templateDirectory, template.fileName) };
}

export function getTemplateStructure(templateId) {
  const template = getWisTemplate(templateId);
  if (!template) return null;

  return {
    sections: ["Preparation", "Procedure", "Inspection / Completion"],
    stepNumberingStyle: "whole numbers beginning at 1",
    headerFields: ["CONTROL NO", "AREA", "APPLICABLE MACHINE", "PROCESS NAME"],
    footerFields: ["REVISION RECORD"],
    worksheetColumns: [
      "S.NO",
      "OPERATION PROCEDURE",
      "CAT",
      "KEY POINTS",
      "ADDITIONAL INFORMATION / SKETCH / PHOTO / EXPLANATION / REFERENCE",
    ],
    // PLC has six pre-formatted operation rows, the smallest of the supplied
    // layouts. Constraining generation prevents it from spilling into the
    // revision record or unformatted rows.
    maxOperationRows: 6,
    procedure: template.procedure,
  };
}
