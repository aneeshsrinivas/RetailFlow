package in.retail.flow.backend.module.analytics;

import in.retail.flow.backend.module.billing.BillingService;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.Principal;
import java.time.LocalDate;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.pdmodel.*;
import org.apache.pdfbox.pdmodel.font.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api")
public class ExportController {
  private final ReportController reports;
  private final BillingService billing;

  private ResponseEntity<byte[]> file(String filename, String type, byte[] bytes) {
    return ResponseEntity.ok()
        .cacheControl(CacheControl.noStore())
        .header("Content-Disposition", "attachment; filename=\"" + filename + "\"")
        .contentType(MediaType.parseMediaType(type))
        .body(bytes);
  }

  @GetMapping({"/manager/{store}/reports.csv", "/admin/{store}/reports.csv"})
  public ResponseEntity<byte[]> csv(
      Principal p,
      @PathVariable UUID store,
      @RequestParam LocalDate from,
      @RequestParam LocalDate to) {
    var days = (List<?>) reports.report(p, store, from, to).get("daily");
    var columns = List.of("day", "sales", "revenue", "discounts", "tax", "collected");
    var csv = new StringBuilder(String.join(",", columns)).append("\r\n");
    for (var day : days) {
      var row = (Map<?, ?>) day;
      csv.append(String.join(",", columns.stream().map(k -> String.valueOf(row.get(k))).toList()))
          .append("\r\n");
    }
    return file(
        "sales-" + store + ".csv",
        "text/csv;charset=UTF-8",
        csv.toString().getBytes(StandardCharsets.UTF_8));
  }

  @GetMapping("/cashier/invoices/{id}/pdf")
  public ResponseEntity<byte[]> pdf(Principal p, @PathVariable UUID id) throws IOException {
    var receipt = billing.receipt(p, id);
    var sale = (Map<?, ?>) receipt.get("sale");
    var lines = new ArrayList<String>();
    lines.add("Sold: " + sale.get("sold_at") + "   Payment: " + sale.get("payment"));
    lines.add("Currency: " + Objects.toString(sale.get("currency"), "unspecified"));
    lines.add("");
    for (var obj : (List<?>) receipt.get("items")) {
      var item = (Map<?, ?>) obj;
      String name = item.get("name").toString().replaceAll("[^ -~]", "?");
      for (int i = 0; i < name.length(); i += 80)
        lines.add(name.substring(i, Math.min(name.length(), i + 80)));
      lines.add(
          "  "
              + item.get("quantity")
              + " x "
              + item.get("price")
              + "  Discount "
              + item.get("discount")
              + "  Tax "
              + item.get("tax")
              + "  Total "
              + item.get("total"));
    }
    lines.add("");
    for (String field : List.of("subtotal", "discount", "tax", "total"))
      lines.add(field.toUpperCase(Locale.ROOT) + "  " + sale.get(field));
    try (var doc = new PDDocument();
        var out = new ByteArrayOutputStream()) {
      var font = new PDType1Font(Standard14Fonts.FontName.COURIER);
      for (int start = 0; start < lines.size(); start += 46) {
        var page = new PDPage();
        doc.addPage(page);
        try (var text = new PDPageContentStream(doc, page)) {
          text.beginText();
          text.setFont(font, 9);
          text.setLeading(15);
          text.newLineAtOffset(36, 750);
          text.showText("RetailFlow   Invoice " + id + "    Page " + doc.getNumberOfPages());
          text.newLine();
          for (var line : lines.subList(start, Math.min(start + 46, lines.size()))) {
            text.newLine();
            text.showText(line);
          }
          text.endText();
        }
      }
      doc.save(out);
      return file("invoice-" + id + ".pdf", "application/pdf", out.toByteArray());
    }
  }
}
