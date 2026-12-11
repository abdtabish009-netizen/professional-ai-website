function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeXml(value: string | number | boolean | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function triggerDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportRowsToCsv(
  filename: string,
  metaHeaderLines: string[],
  headers: string[],
  rows: (string | number | boolean | null | undefined)[][]
): void {
  const lines: string[] = [
    ...metaHeaderLines.map((line) => `# ${line}`),
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  triggerDownload(filename, `\uFEFF${lines.join('\r\n')}`, 'text/csv;charset=utf-8;');
}

export interface ExcelWorksheetInput {
  name: string;
  headers: string[];
  rows: (string | number | boolean | null | undefined)[][];
}

export function exportMultiSheetExcelXml(
  filename: string,
  reportMeta: { title: string; generatedAt: string; dataPeriod: string; dataSource: string },
  sheets: ExcelWorksheetInput[]
): void {
  const safeSheetName = (name: string) => name.replace(/[\\/*?:[\]]/g, '').slice(0, 31) || 'Sheet';

  const worksheetsXml = sheets
    .map((sheet) => {
      const allRows = [
        [reportMeta.title],
        [`Generated: ${reportMeta.generatedAt}`, `Data Period: ${reportMeta.dataPeriod}`, `Source: ${reportMeta.dataSource}`],
        [],
        sheet.headers,
        ...sheet.rows,
      ];

      const rowsXml = allRows
        .map((row, rowIdx) => {
          const isHeaderRow = rowIdx === 3;
          const cellsXml = row
            .map((cell) => {
              const isNum = typeof cell === 'number' && Number.isFinite(cell);
              const styleAttr = isHeaderRow ? ' ss:StyleID="Header"' : '';
              return `<Cell${styleAttr}><Data ss:Type="${isNum ? 'Number' : 'String'}">${escapeXml(
                isNum ? cell : cell ?? ''
              )}</Data></Cell>`;
            })
            .join('');
          return `<Row>${cellsXml}</Row>`;
        })
        .join('\n');

      return `<Worksheet ss:Name="${escapeXml(safeSheetName(sheet.name))}">
  <Table>
    ${rowsXml}
  </Table>
</Worksheet>`;
    })
    .join('\n');

  const workbookXml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:x="urn:schemas-microsoft-com:office:excel"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="Header">
      <Font ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#102B3F" ss:Pattern="Solid"/>
    </Style>
  </Styles>
  ${worksheetsXml}
</Workbook>`;

  triggerDownload(filename, workbookXml, 'application/vnd.ms-excel;charset=utf-8;');
}
