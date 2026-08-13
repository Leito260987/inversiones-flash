package com.inversionesflash.api.service.impl;

import com.inversionesflash.api.dto.response.ResumenReporte;
import com.inversionesflash.api.exception.NegocioException;
import com.inversionesflash.api.service.ReporteExporter;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Component;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;

/** RF7 - Exportacion a Excel con Apache POI (XLSX). */
@Component
public class ReporteExcelExporter implements ReporteExporter {

    @Override public String formato()    { return "excel"; }
    @Override public String extension()  { return "xlsx"; }
    @Override public String contentType() {
        return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    }

    @Override
    public byte[] exportar(ResumenReporte r) {
        try (Workbook wb = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            CellStyle titulo = wb.createCellStyle();
            Font fTitulo = wb.createFont();
            fTitulo.setBold(true);
            fTitulo.setFontHeightInPoints((short) 14);
            titulo.setFont(fTitulo);

            CellStyle cabecera = wb.createCellStyle();
            Font fCabecera = wb.createFont();
            fCabecera.setBold(true);
            fCabecera.setColor(IndexedColors.WHITE.getIndex());
            cabecera.setFont(fCabecera);
            cabecera.setFillForegroundColor(IndexedColors.DARK_BLUE.getIndex());
            cabecera.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            cabecera.setAlignment(HorizontalAlignment.CENTER);

            CellStyle moneda = wb.createCellStyle();
            moneda.setDataFormat(wb.createDataFormat().getFormat("#,##0.00"));

            Sheet hoja = wb.createSheet("Resumen");
            int f = 0;

            Row r0 = hoja.createRow(f++);
            celda(r0, 0, "INVERSIONES FLASH - Reporte de gestion", titulo);
            celda(hoja.createRow(f++), 0, "Periodo: " + r.getPeriodo(), null);
            f++;

            fila(hoja.createRow(f++), "Total colocado (S/)",  r.getTotalColocado(),  moneda);
            fila(hoja.createRow(f++), "Total recaudado (S/)", r.getTotalRecaudado(), moneda);
            fila(hoja.createRow(f++), "Total mora (S/)",      r.getTotalMora(),      moneda);
            fila(hoja.createRow(f++), "Contratos emitidos",   r.getContratosEmitidos());
            fila(hoja.createRow(f++), "Contratos vigentes",   r.getContratosVigentes());
            fila(hoja.createRow(f++), "Clientes en mora",     r.getClientesEnMora());
            f++;

            Row head = hoja.createRow(f++);
            String[] cols = {"Sede", "Contratos", "Colocado", "Recaudado", "Mora pendiente"};
            for (int c = 0; c < cols.length; c++) {
                celda(head, c, cols[c], cabecera);
            }

            if (r.getPorSede() != null) {
                for (ResumenReporte.ItemSede item : r.getPorSede()) {
                    Row fila = hoja.createRow(f++);
                    celda(fila, 0, item.getSede(), null);
                    fila.createCell(1).setCellValue(item.getContratos());
                    numero(fila, 2, item.getColocado(), moneda);
                    numero(fila, 3, item.getRecaudado(), moneda);
                    numero(fila, 4, item.getMora(), moneda);
                }
            }

            for (int c = 0; c < cols.length; c++) {
                hoja.autoSizeColumn(c);
            }

            wb.write(out);
            return out.toByteArray();

        } catch (IOException ex) {
            throw new NegocioException("No se pudo generar el archivo Excel: " + ex.getMessage());
        }
    }

    private void celda(Row row, int col, String valor, CellStyle style) {
        Cell c = row.createCell(col);
        c.setCellValue(valor);
        if (style != null) {
            c.setCellStyle(style);
        }
    }

    private void numero(Row row, int col, BigDecimal valor, CellStyle style) {
        Cell c = row.createCell(col);
        c.setCellValue(valor != null ? valor.doubleValue() : 0d);
        c.setCellStyle(style);
    }

    private void fila(Row row, String etiqueta, BigDecimal valor, CellStyle style) {
        celda(row, 0, etiqueta, null);
        numero(row, 1, valor, style);
    }

    private void fila(Row row, String etiqueta, long valor) {
        celda(row, 0, etiqueta, null);
        row.createCell(1).setCellValue(valor);
    }
}
