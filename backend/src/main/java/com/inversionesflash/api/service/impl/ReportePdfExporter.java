package com.inversionesflash.api.service.impl;

import com.inversionesflash.api.dto.response.ResumenReporte;
import com.inversionesflash.api.exception.NegocioException;
import com.inversionesflash.api.service.ReporteExporter;
import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.stereotype.Component;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/** RF7 - Exportacion a PDF con OpenPDF (fork LGPL de iText 4). */
@Component
public class ReportePdfExporter implements ReporteExporter {

    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
    private static final Color AZUL = new Color(21, 67, 121);

    @Override public String formato()     { return "pdf"; }
    @Override public String extension()   { return "pdf"; }
    @Override public String contentType() { return "application/pdf"; }

    @Override
    public byte[] exportar(ResumenReporte r) {
        Document doc = new Document(PageSize.A4, 36, 36, 48, 36);
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PdfWriter.getInstance(doc, out);
            doc.open();

            Font fTitulo = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, AZUL);
            Font fSub = FontFactory.getFont(FontFactory.HELVETICA, 10, Color.DARK_GRAY);
            Font fSeccion = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, AZUL);
            Font fTexto = FontFactory.getFont(FontFactory.HELVETICA, 10);
            Font fCabecera = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, Color.WHITE);

            Paragraph titulo = new Paragraph("INVERSIONES FLASH", fTitulo);
            titulo.setAlignment(Element.ALIGN_CENTER);
            doc.add(titulo);

            Paragraph subtitulo = new Paragraph("Reporte de gestion de creditos y recaudacion", fSub);
            subtitulo.setAlignment(Element.ALIGN_CENTER);
            doc.add(subtitulo);

            Paragraph periodo = new Paragraph("Periodo: " + r.getPeriodo()
                    + "   |   Emitido: " + LocalDateTime.now().format(FMT), fSub);
            periodo.setAlignment(Element.ALIGN_CENTER);
            periodo.setSpacingAfter(18f);
            doc.add(periodo);

            doc.add(new Paragraph("1. Indicadores generales", fSeccion));
            doc.add(Chunk.NEWLINE);

            PdfPTable resumen = new PdfPTable(2);
            resumen.setWidthPercentage(100);
            resumen.setWidths(new float[]{3f, 2f});
            dato(resumen, "Total colocado (S/)",  formato(r.getTotalColocado()),  fTexto);
            dato(resumen, "Total recaudado (S/)", formato(r.getTotalRecaudado()), fTexto);
            dato(resumen, "Mora cobrada (S/)",    formato(r.getTotalMora()),      fTexto);
            dato(resumen, "Contratos emitidos",   String.valueOf(r.getContratosEmitidos()), fTexto);
            dato(resumen, "Contratos vigentes",   String.valueOf(r.getContratosVigentes()), fTexto);
            dato(resumen, "Clientes en mora",     String.valueOf(r.getClientesEnMora()),    fTexto);
            resumen.setSpacingAfter(18f);
            doc.add(resumen);

            doc.add(new Paragraph("2. Detalle por sede", fSeccion));
            doc.add(Chunk.NEWLINE);

            PdfPTable tabla = new PdfPTable(5);
            tabla.setWidthPercentage(100);
            tabla.setWidths(new float[]{3f, 1.5f, 2f, 2f, 2f});
            for (String col : new String[]{"Sede", "Contratos", "Colocado", "Recaudado", "Mora pendiente"}) {
                PdfPCell c = new PdfPCell(new Phrase(col, fCabecera));
                c.setBackgroundColor(AZUL);
                c.setPadding(6f);
                c.setHorizontalAlignment(Element.ALIGN_CENTER);
                tabla.addCell(c);
            }

            if (r.getPorSede() != null) {
                for (ResumenReporte.ItemSede item : r.getPorSede()) {
                    tabla.addCell(celda(item.getSede(), fTexto, Element.ALIGN_LEFT));
                    tabla.addCell(celda(String.valueOf(item.getContratos()), fTexto, Element.ALIGN_CENTER));
                    tabla.addCell(celda(formato(item.getColocado()), fTexto, Element.ALIGN_RIGHT));
                    tabla.addCell(celda(formato(item.getRecaudado()), fTexto, Element.ALIGN_RIGHT));
                    tabla.addCell(celda(formato(item.getMora()), fTexto, Element.ALIGN_RIGHT));
                }
            }
            doc.add(tabla);

            Paragraph pie = new Paragraph(
                    "\nDocumento generado automaticamente por el Sistema Integrado de Gestion Documentaria.", fSub);
            pie.setAlignment(Element.ALIGN_CENTER);
            doc.add(pie);

            doc.close();
            return out.toByteArray();

        } catch (Exception ex) {
            throw new NegocioException("No se pudo generar el archivo PDF: " + ex.getMessage());
        }
    }

    private void dato(PdfPTable tabla, String etiqueta, String valor, Font fuente) {
        tabla.addCell(celda(etiqueta, fuente, Element.ALIGN_LEFT));
        tabla.addCell(celda(valor, fuente, Element.ALIGN_RIGHT));
    }

    private PdfPCell celda(String texto, Font fuente, int alineacion) {
        PdfPCell c = new PdfPCell(new Phrase(texto, fuente));
        c.setPadding(5f);
        c.setHorizontalAlignment(alineacion);
        return c;
    }

    private String formato(BigDecimal valor) {
        return valor == null ? "0.00" : String.format("%,.2f", valor);
    }
}
