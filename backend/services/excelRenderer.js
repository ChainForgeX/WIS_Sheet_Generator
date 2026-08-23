import ExcelJS from "exceljs";
import path from "path";
import { config } from "../config/index.js";
import { getWisTemplate } from "../templates/wisTemplates.js";

const HEADER_PATTERNS = {
  stepNumber: /(?:^|\s)(S\.?\s*NO|SR\.?\s*NO)(?:\s|$)/i,
  operation: /(OPERATION\s*PROCEDURE|OPERATION|PROCEDURE)/i,
  keyPoints: /KEY\s*POINTS?/i,
  additional: /(ADDITIONAL\s*INFORMATION|SKETCH|PHOTO|EXPLANATION|REFERENCE)/i,
};

const BILINGUAL_INDENT = "    ";

function cellText(cell) {
  if (!cell || cell.value == null) return "";
  if (typeof cell.value === "string") return cell.value;
  if (typeof cell.value === "object" && Array.isArray(cell.value.richText)) {
    return cell.value.richText.map((part) => part.text || "").join("");
  }
  return String(cell.value);
}

function findColumnByPattern(sheet, rowNumber, pattern) {
  const row = sheet.getRow(rowNumber);
  let found = null;
  row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
    if (!found && pattern.test(cellText(cell))) found = sheet.getColumn(colNumber).letter;
  });
  return found;
}

function findOperationTable(sheet) {
  for (let row = 1; row <= sheet.rowCount; row += 1) {
    const stepNumber = findColumnByPattern(sheet, row, HEADER_PATTERNS.stepNumber);
    const operation = findColumnByPattern(sheet, row, HEADER_PATTERNS.operation);
    if (stepNumber && operation) {
      return {
        headerRow: row,
        bodyStartRow: row + 1,
        stepNumber,
        operation,
        keyPoints: findColumnByPattern(sheet, row, HEADER_PATTERNS.keyPoints),
        additional: findColumnByPattern(sheet, row, HEADER_PATTERNS.additional),
      };
    }
  }
  throw new Error("The selected WIS template does not contain an operation table.");
}

function findRevisionRecordRow(sheet, bodyStartRow, stepNumberColumn) {
  for (let row = bodyStartRow; row <= sheet.rowCount; row += 1) {
    if (/REVISION\s+RECORD/i.test(cellText(sheet.getCell(`${stepNumberColumn}${row}`)))) return row;
  }
  return sheet.rowCount + 1;
}

function flattenSteps(wisContent) {
  return (wisContent.sections || []).flatMap((section) =>
    (section.steps || []).map((step) => ({
      ...step,
      sectionTitle: section.title || "",
      sectionTitleHindi: section.titleHindi || "",
    }))
  );
}

function masterCell(sheet, address) {
  const cell = sheet.getCell(address);
  return cell.master || cell;
}

function appendCellValue(cell, value) {
  if (!value) return;
  const existing = cell.value == null || cell.value === "" ? "" : `${cell.value}\n`;
  cell.value = `${existing}${value}`;
}

function extForExcelImage(filePath) {
  const ext = path.extname(filePath).toLowerCase().replace(".", "");
  if (ext === "jpg") return "jpeg";
  if (["jpeg", "png"].includes(ext)) return ext;
  return null;
}

function bilingualText(englishValue, hindiValue) {
  const english = String(englishValue || "").trim();
  const hindi = String(hindiValue || "").trim();
  if (!english) return "";
  if (!hindi) return english;
  return `${english}\n${BILINGUAL_INDENT}${hindi}`;
}

function stepKeyPoints(step) {
  const lines = [];
  const spec = String(step.spec || "").trim();
  const specHindi = String(step.specHindi || "").trim();
  const warning = String(step.warning || "").trim();
  const warningHindi = String(step.warningHindi || "").trim();

  if (spec) {
    lines.push(`Specification: ${spec}`);
    if (specHindi) lines.push(`${BILINGUAL_INDENT}विशिष्टता: ${specHindi}`);
  }
  if (warning) {
    lines.push(`Safety: ${warning}`);
    if (warningHindi) lines.push(`${BILINGUAL_INDENT}सुरक्षा: ${warningHindi}`);
  }

  return lines.join("\n");
}

/**
 * Opens the selected approved WIS template and fills only its operation-table
 * cells. This retains the supplied columns, merged cells, symbols, images,
 * headers, row labels, signatures and revision records exactly as provided.
 */
export async function renderExcel(wisContent, uploadId, templateId, wisImagePaths = []) {
  const template = getWisTemplate(templateId);
  if (!template) throw new Error("The selected WIS sheet is not available.");

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(template.path);
  workbook.creator = "WIS Generator";
  workbook.modified = new Date();

  const sheet = workbook.worksheets[0];
  if (!sheet) throw new Error("The selected WIS template has no worksheet.");

  const table = findOperationTable(sheet);
  const bodyEndRow = findRevisionRecordRow(sheet, table.bodyStartRow, table.stepNumber) - 1;
  // Only existing numbered rows are writable operation rows. Some templates
  // merge a key-points cell across adjacent rows; using these anchors avoids
  // corrupting that merge or writing into the revision area.
  const operationRows = [];
  for (let row = table.bodyStartRow; row <= bodyEndRow; row += 1) {
    if (/^\s*\d+[\.)-]?\s*$/.test(cellText(sheet.getCell(`${table.stepNumber}${row}`)))) operationRows.push(row);
  }
  const capacity = operationRows.length;
  const steps = flattenSteps(wisContent);
  if (steps.length > capacity) {
    throw new Error(`The selected WIS layout has room for ${capacity} operation rows, but ${steps.length} were generated.`);
  }

  const procedureTitle = wisContent.header?.["Procedure Title"] || wisContent.header?.Title || template.procedure;
  const procedureTitleHindi =
    wisContent.headerHindi?.["Procedure Title"] ||
    wisContent.headerHindi?.Title ||
    procedureTitle;
  const processNameText = bilingualText(procedureTitle, procedureTitleHindi);
  for (let row = 1; row < table.bodyStartRow; row += 1) {
    const headerRow = sheet.getRow(row);
    let updated = false;
    headerRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      if (updated) return;
      if (/PROCESS\s+NAME/i.test(cellText(cell))) {
        const nextAddress = `${sheet.getColumn(colNumber + 1).letter}${row}`;
          masterCell(sheet, nextAddress).value = processNameText;
        updated = true;
      }
    });
    if (updated) break;
  }

  if (!operationRows.length) {
    throw new Error("The selected WIS layout has no writable operation rows.");
  }

  const writableColumns = [table.stepNumber, table.operation, table.keyPoints, table.additional].filter(Boolean);
  if (!writableColumns.length) {
    throw new Error("The selected WIS layout could not map writable columns.");
  }

  // Clear each merged field once. Never assign a value to a merged child cell:
  // ExcelJS correctly redirects it to the master, which otherwise clears a
  // preceding operation's merged content.
  const cleared = new Set();
  for (const row of operationRows) {
    for (const column of writableColumns) {
      const cell = masterCell(sheet, `${column}${row}`);
      if (!cleared.has(cell.address)) {
        cell.value = "";
        cleared.add(cell.address);
      }
    }
  }

  for (const [index, row] of operationRows.entries()) {
    const step = steps[index];
    if (!step) continue;
    const stepText = bilingualText(step.instruction, step.instructionHindi);
    const sectionText = bilingualText(step.sectionTitle, step.sectionTitleHindi);
    masterCell(sheet, `${table.stepNumber}${row}`).value = step.number ?? index + 1;
    appendCellValue(masterCell(sheet, `${table.operation}${row}`), stepText);
    if (table.keyPoints) appendCellValue(masterCell(sheet, `${table.keyPoints}${row}`), stepKeyPoints(step));
    if (table.additional) appendCellValue(masterCell(sheet, `${table.additional}${row}`), sectionText);

    for (const column of writableColumns) {
      const cell = masterCell(sheet, `${column}${row}`);
      cell.alignment = {
        ...(cell.alignment || {}),
        wrapText: true,
        vertical: "top",
      };
    }

    const lineCount = [stepText, stepKeyPoints(step), sectionText]
      .filter(Boolean)
      .reduce((sum, text) => sum + String(text).split(/\n/).length, 0);
    const longest = Math.max(
      stepText.length,
      stepKeyPoints(step).length,
      sectionText.length
    );
    const heightByLength = Math.ceil(longest / 65) * 15;
    const heightByLines = lineCount * 17;
    sheet.getRow(row).height = Math.max(sheet.getRow(row).height || 18, heightByLength, heightByLines, 28);
  }

  if (table.additional && wisImagePaths.length) {
    const additionalColNumber = sheet.getColumn(table.additional).number;
    const imageRows = operationRows.slice(0, wisImagePaths.length);
    for (const [index, row] of imageRows.entries()) {
      const imagePath = wisImagePaths[index];
      const extension = extForExcelImage(imagePath);
      if (!extension) continue;

      const imageId = workbook.addImage({
        filename: imagePath,
        extension,
      });

      // Place image within the additional-information cell for this row.
      sheet.addImage(imageId, {
        tl: { col: additionalColNumber - 1 + 0.05, row: row - 1 + 0.08 },
        br: { col: additionalColNumber - 1 + 0.95, row: row - 1 + 0.92 },
        editAs: "oneCell",
      });

      sheet.getRow(row).height = Math.max(sheet.getRow(row).height || 18, 92);
    }
  }

  const outputPath = path.join(config.storageDir, `${uploadId}.xlsx`);
  await workbook.xlsx.writeFile(outputPath);
  return outputPath;
}
